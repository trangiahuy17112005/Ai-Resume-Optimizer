  import { GoogleGenAI } from "@google/genai";

  import env from "../config/env";
  import ApiError from "../utils/ApiError";

  const requestTimeoutMs = 30_000;
  const retryDelayMs = 1_000;
  const groqEndpoint = "https://api.groq.com/openai/v1/chat/completions";

  let client: GoogleGenAI | null = null;

  function getClient(): GoogleGenAI {
    if (!client) {
      client = new GoogleGenAI({ apiKey: env.geminiApiKey });
    }

    return client;
  }

  function isRetryable(details: {
    status: number | null;
    message: string;
  }): boolean {
    return (
      details.status === 429 ||
      details.status === 503 ||
      details.status === 500 ||
      /\b(429|503|500)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(
        details.message
      ) ||
      /timeout|timed out|deadline exceeded|abort|invalid json|empty response/i.test(
        details.message
      )
    );
  }

  function isModelNotFound(details: {
    status: number | null;
    message: string;
  }): boolean {
    return (
      details.status === 404 || /\b404\b|NOT_FOUND/i.test(details.message)
    );
  }

  function getModelCandidates(): string[] {
    const primary = env.geminiModel.trim();
    const fallbacks = env.geminiFallbackModels
      .map((model) => model.trim())
      .filter((model) => model.length > 0);

    return Array.from(new Set([primary, ...fallbacks].filter(Boolean)));
  }

  function getErrorDetails(
    error: unknown
  ): { status: number | null; message: string } {
    if (!error || typeof error !== "object") {
      return {
        status: null,
        message: String(error),
      };
    }

    const candidate = error as {
      status?: unknown;
      statusCode?: unknown;
      message?: unknown;
    };
    const rawStatus = candidate.status ?? candidate.statusCode;
    const status = Number(rawStatus);

    return {
      status: Number.isInteger(status) ? status : null,
      message:
        typeof candidate.message === "string"
          ? candidate.message.slice(0, 400)
          : "Unknown Gemini error",
    };
  }

  function pause(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  class InvalidJsonResponseError extends Error {}

  function parseJsonResponse(text: string): unknown {
    const trimmed = text.trim();
    const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    const json = fenced ? fenced[1] : trimmed;

    try {
      return JSON.parse(json) as unknown;
    } catch {
      throw new InvalidJsonResponseError("The AI returned invalid JSON.");
    }
  }

  async function callGroq(prompt: string): Promise<unknown> {
    const response = await fetch(groqEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.groqApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: env.groqModel,
        messages: [
          {
            role: "system",
            content:
              "Follow the task instructions and exact JSON object schema in the user message. Return only a valid JSON object, without Markdown or surrounding text.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0,
        response_format: { type: "json_object" },
      }),
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (!response.ok) {
      const errorText = (await response.text()).slice(0, 400);
      throw new Error(
        `Groq request failed (${response.status}): ${errorText || response.statusText}`
      );
    }

    const payload: unknown = await response.json();
    if (
      !payload ||
      typeof payload !== "object" ||
      !("choices" in payload) ||
      !Array.isArray(payload.choices)
    ) {
      throw new Error("Groq returned an invalid completion response.");
    }

    const firstChoice: unknown = payload.choices[0];
    if (
      !firstChoice ||
      typeof firstChoice !== "object" ||
      !("message" in firstChoice) ||
      !firstChoice.message ||
      typeof firstChoice.message !== "object" ||
      !("content" in firstChoice.message) ||
      typeof firstChoice.message.content !== "string" ||
      !firstChoice.message.content.trim()
    ) {
      throw new Error("Groq returned an empty or invalid message.");
    }

    return parseJsonResponse(firstChoice.message.content);
  }

  export async function generateJson(prompt: string): Promise<unknown> {
    let lastDetails: { status: number | null; message: string } | null = null;
    let geminiError: ApiError | null = null;

    if (env.geminiApiKey.trim()) {
      const ai = getClient();
      const models = getModelCandidates();
      const primary = models[0];

      geminiModels: for (const model of models) {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const response = await ai.models.generateContent({
              model,
              contents: prompt,
              config: {
                responseMimeType: "application/json",
                httpOptions: { timeout: requestTimeoutMs },
              },
            });

            if (!response.text?.trim()) {
              throw new InvalidJsonResponseError(
                "The AI returned an empty response."
              );
            }

            if (model !== primary) {
              console.warn(`[Gemini] Used fallback model: ${model}`);
            }

            return parseJsonResponse(response.text);
          } catch (error) {
            const details =
              error instanceof InvalidJsonResponseError
                ? { status: null, message: error.message }
                : getErrorDetails(error);
            lastDetails = details;

            if (details.status === 401 || details.status === 403) {
              console.error("[Gemini] JSON generation failed", {
                model,
                ...details,
              });
              geminiError = new ApiError(
                502,
                "Gemini rejected the server credentials. Check GEMINI_API_KEY and API access."
              );
              break geminiModels;
            }

            if (details.status === 400) {
              console.error("[Gemini] JSON generation failed", {
                model,
                ...details,
              });
              geminiError = new ApiError(
                502,
                "Gemini rejected the request. Check GEMINI_MODEL and the server configuration."
              );
              break geminiModels;
            }

            if (isModelNotFound(details)) {
              console.warn(
                `[Gemini] Model not found (${model}), trying next fallback.`
              );
              break;
            }

            if (isRetryable(details)) {
              console.warn(
                `[Gemini] [${model}] attempt ${attempt + 1} failed (${details.status ?? "unknown"}): ${details.message.slice(0, 200)}`
              );
              if (attempt === 0) {
                await pause(retryDelayMs * (attempt + 1));
                continue;
              }
              break;
            }

            console.error("[Gemini] JSON generation failed", {
              model,
              ...details,
            });
            geminiError = new ApiError(
              502,
              "AI analysis is temporarily unavailable. Please try again later."
            );
            break geminiModels;
          }
        }
      }

      console.error("[Gemini] JSON generation failed on all models", {
        models,
        lastDetails,
      });
    } else if (!env.groqApiKey.trim()) {
      throw new ApiError(
        503,
        "Gemini AI is not configured. Set GEMINI_API_KEY or GROQ_API_KEY on the server."
      );
    }

    if (env.groqApiKey.trim()) {
      try {
        console.warn("[AI] Gemini unavailable; trying Groq fallback.");
        return await callGroq(prompt);
      } catch (error) {
        const details = getErrorDetails(error);
        console.error("[Groq] JSON generation failed", details);
        throw new ApiError(
          502,
          "AI analysis is temporarily unavailable. Please try again later."
        );
      }
    }

    if (geminiError) {
      throw geminiError;
    }

    if (lastDetails?.status === 429) {
      throw new ApiError(
        502,
        "Gemini is rate-limited or its quota is exhausted. Please try again later."
      );
    }

    throw new ApiError(
      502,
      "AI analysis is temporarily unavailable. Please try again later."
    );
  }
