// ─────────────────────────────────────────────────────────────────────────────
// API CLIENT — Axios instance.
// Disabled in the boilerplate (no backend yet). Uncomment when the backend
// is connected, and delete the `apiClient = null` placeholder below.
// ─────────────────────────────────────────────────────────────────────────────

// import axios, {
//   type AxiosError,
//   type AxiosResponse,
// } from "axios";

// interface ApiErrorBody {
//   message?: string;
//   details?: unknown;
// }

// interface ApiErrorPayload {
//   error?: ApiErrorBody;
// }

// interface ApiError {
//   status?: number;
//   message: string;
//   details?: unknown;
//   original: AxiosError<ApiErrorPayload>;
// }

// export const apiClient = axios.create({
//   baseURL: "/api",
//   withCredentials: true,
//   headers: { "Content-Type": "application/json" },
// });

// apiClient.interceptors.response.use(
//   (res: AxiosResponse): AxiosResponse => res,
//   (err: AxiosError<ApiErrorPayload>): Promise<never> => {
//     const message =
//       err.response?.data?.error?.message ||
//       err.message ||
//       "Request failed";

//     const error: ApiError = {
//       status: err.response?.status,
//       message,
//       details: err.response?.data?.error?.details,
//       original: err,
//     };

//     return Promise.reject(error);
//   }
// );

// Placeholder so existing imports from "./client" don't break while mocked.
export const apiClient = null;