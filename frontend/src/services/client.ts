import axios from "axios";
import type {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

declare module "axios" {
  interface AxiosRequestConfig {
    skipAuthRefresh?: boolean;
    _retry?: boolean;
    _sessionStamp?: number;
  }

  interface InternalAxiosRequestConfig {
    skipAuthRefresh?: boolean;
    _retry?: boolean;
    _sessionStamp?: number;
  }
}

interface LockManagerLike {
  request(name: string, callback: () => Promise<void>): Promise<void>;
}

interface NavigatorWithLocks {
  locks?: LockManagerLike;
}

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
export const apiBaseUrl: string =
  typeof configuredApiUrl === "string" && configuredApiUrl.length > 0
    ? configuredApiUrl
    : "/api";

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

const refreshClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

let refreshPromise: Promise<void> | null = null;
let refreshController: AbortController | null = null;
let sessionStamp = 0;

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

// Skip automatic refresh for auth endpoints and already retried requests.
function shouldSkipRefresh(config: InternalAxiosRequestConfig): boolean {
  if (config.skipAuthRefresh === true || config._retry === true) {
    return true;
  }

  const url = config.url ? config.url : "";

  return (
    url.includes("/auth/login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/refresh") ||
    url.includes("/auth/logout") ||
    url.includes("/auth/forgot-password") ||
    url.includes("/auth/reset-password") ||
    url.includes("/auth/oauth/exchange")
  );
}

// Read the HTTP status of a normalized or Axios error.
function errorStatus(error: unknown): number | null {
  if (error instanceof ApiClientError) {
    return error.status;
  }

  if (axios.isAxiosError(error)) {
    return error.response ? error.response.status : null;
  }

  return null;
}

// Notify listeners only when the session is genuinely expired.
function dispatchSessionExpired(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:session-expired"));
  }
}

// Abort an in-flight refresh before it can clobber a newer session.
function abortPendingRefresh(): void {
  if (refreshController !== null) {
    refreshController.abort();
    refreshController = null;
  }
}

// Bump the session stamp and cancel any refresh started by an older session.
export function markSessionEstablished(): void {
  sessionStamp += 1;
  abortPendingRefresh();
}

// Abort a pending refresh without starting a new session.
export function cancelPendingRefresh(): void {
  abortPendingRefresh();
}

// Serialize refresh across tabs when the browser exposes Web Locks.
function runWithRefreshLock(task: () => Promise<void>): Promise<void> {
  if (typeof navigator === "undefined") {
    return task();
  }

  const nav = navigator as unknown as NavigatorWithLocks;
  const locks = nav.locks;

  if (!locks) {
    return task();
  }

  return locks.request("cvanta-auth-refresh", task);
}

// Send one refresh request with an abortable signal.
function performRefresh(): Promise<void> {
  const controller = new AbortController();
  refreshController = controller;

  return refreshClient
    .post("/auth/refresh", {}, { signal: controller.signal })
    .then((): void => undefined)
    .finally((): void => {
      if (refreshController === controller) {
        refreshController = null;
      }
    });
}

// Start one shared refresh request and clear it when settled.
function startRefresh(): Promise<void> {
  if (refreshPromise !== null) {
    return refreshPromise;
  }

  const stampAtStart = sessionStamp;
  const task = (): Promise<void> => {
    if (stampAtStart !== sessionStamp) {
      return Promise.reject(new ApiClientError("Session changed", null, null));
    }

    return performRefresh();
  };
  const pending = runWithRefreshLock(task).finally((): void => {
    if (refreshPromise === pending) {
      refreshPromise = null;
    }
  });
  refreshPromise = pending;

  return pending;
}

// Retry the original request once and expire the session only on a 401.
async function retryRequest(
  config: InternalAxiosRequestConfig,
  stampAtStart: number | undefined
): Promise<AxiosResponse> {
  try {
    return await apiClient.request(config);
  } catch (retryError: unknown) {
    const isCurrent =
      stampAtStart === undefined || stampAtStart === sessionStamp;

    if (errorStatus(retryError) === 401 && isCurrent) {
      dispatchSessionExpired();
    }

    throw retryError;
  }
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    config._sessionStamp = sessionStamp;
    return config;
  }
);

apiClient.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  async (error: unknown): Promise<AxiosResponse> => {
    if (!axios.isAxiosError(error)) {
      throw normalizeError(error);
    }

    const config = error.config;
    const status = error.response ? error.response.status : null;

    if (status !== 401 || !config || shouldSkipRefresh(config)) {
      throw normalizeError(error);
    }

    const stampAtStart = config._sessionStamp;

    // Ignore failures from requests started before a newer login/logout.
    if (stampAtStart !== undefined && stampAtStart !== sessionStamp) {
      throw normalizeError(error);
    }

    config._retry = true;

    try {
      await startRefresh();
    } catch (refreshError: unknown) {
      if (errorStatus(refreshError) === 401) {
        try {
          return await retryRequest(config, stampAtStart);
        } catch (retryError: unknown) {
          throw normalizeError(retryError);
        }
      }

      throw normalizeError(refreshError);
    }

    try {
      return await retryRequest(config, stampAtStart);
    } catch (retryError: unknown) {
      throw normalizeError(retryError);
    }
  }
);
