import axios from "axios";
import type { AxiosError, AxiosResponse } from "axios";

interface ApiErrorBody {
  message?: string;
  details?: unknown;
}

interface ApiErrorPayload {
  error?: ApiErrorBody;
}

export class ApiClientError extends Error {
  readonly status: number | null;
  readonly details: unknown;

  constructor(message: string, status: number | null, details: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

const configuredApiUrl = import.meta.env.VITE_API_URL;
const apiBaseUrl: string =
  typeof configuredApiUrl === "string" && configuredApiUrl.length > 0
    ? configuredApiUrl
    : "/api";

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

// Normalize API and network failures into a single Error shape.
function normalizeError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorPayload>;
    const response = axiosError.response ? axiosError.response : null;
    const payload = response ? response.data : null;
    const body = payload && payload.error ? payload.error : null;
    const message =
      body && body.message
        ? body.message
        : axiosError.message
          ? axiosError.message
          : "Request failed";
    const details = body && body.details !== undefined ? body.details : null;

    return new ApiClientError(message, response ? response.status : null, details);
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message, null, null);
  }

  return new ApiClientError("Request failed", null, null);
}

apiClient.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  (error: unknown): Promise<never> => Promise.reject(normalizeError(error))
);
