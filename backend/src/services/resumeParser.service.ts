import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

import type { ResumeFileType } from "../models/Resume";
import { buildPrompt } from "../prompts/resumeParsing.prompt";
import ApiError from "../utils/ApiError";
import { generateJson } from "./ai.client";
import { parsedResumeSectionsSchema } from "../validators/resumeParsing";

function normalizeSpacedHeadings(text: string): string {
  return text.replace(
    /\b(?:[A-Z]\s+){2,}[A-Z]\b/g,
    (match) => match.replace(/\s+/g, "")
  );
}

function normalizeText(value: string): string {
  return normalizeSpacedHeadings(value)
    .replace(/--\s*\d+\s*of\s*\d+\s*--/gi, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function extractRawText(
  buffer: Buffer,
  fileType: ResumeFileType
): Promise<string> {
  if (fileType === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy().catch(() => undefined);
  }
}

// Extract readable text from a PDF or DOCX buffer.
export async function extractTextFromBuffer(
  buffer: Buffer,
  fileType: ResumeFileType
): Promise<string> {
  let extracted = "";

  try {
    extracted = await extractRawText(buffer, fileType);
  } catch {
    throw new ApiError(
      422,
      "Could not read this file. Please upload a valid, text-based PDF or DOCX."
    );
  }

  const clean = normalizeText(extracted);

  if (clean.length < 30) {
    throw new ApiError(
      422,
      "Could not extract enough text from this file. Please upload a text-based PDF or DOCX."
    );
  }

  return clean;
}

export async function parseResumeText(
  rawText: string
): Promise<Record<string, unknown>> {
  const response = await generateJson(buildPrompt(rawText));
  const parsed = parsedResumeSectionsSchema.safeParse(response);

  if (!parsed.success) {
    console.error(
      "[Resume parser] Gemini response failed schema validation",
      parsed.error.issues.map(({ path, message }) => ({
        path: path.join("."),
        message,
      }))
    );
    throw new ApiError(
      502,
      "The AI could not structure this resume. Please try uploading it again."
    );
  }

  return parsed.data;
}
