const REQUEST_TIMEOUT_MS = 10_000;

interface JsonRecord {
  [key: string]: unknown;
}

export function asRecord(value: unknown): JsonRecord | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as JsonRecord;
}

// Fetch JSON from a provider with a short timeout and safe error messages.
export async function fetchJson<T>(
  url: string,
  options: RequestInit,
  label: string
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const record = asRecord(data);
    const errorDescription = record ? record.error_description : undefined;
    const errorCode = record ? record.error : undefined;
    const message = record ? record.message : undefined;
    const detail =
      typeof errorDescription === "string"
        ? errorDescription
        : typeof errorCode === "string"
          ? errorCode
          : typeof message === "string"
            ? message
            : `HTTP ${response.status}`;

    throw new Error(`${label} failed: ${detail}`);
  }

  if (data === null) {
    throw new Error(`${label} returned an empty response`);
  }

  return data as T;
}
