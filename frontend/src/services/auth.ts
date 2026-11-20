import axios from "axios";

import type {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
} from "../types/auth";

const apiBaseUrl: string =
  typeof import.meta.env.VITE_API_URL === "string"
    ? import.meta.env.VITE_API_URL
    : "/api";

const http = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

export const authApi = {
  me: () => http.get<AuthResponse>("/auth/me").then((res) => res.data),

  login: (data: LoginCredentials) =>
    http.post<AuthResponse>("/auth/login", data).then((res) => res.data),

  register: (data: RegisterCredentials) =>
    http.post<AuthResponse>("/auth/register", data).then((res) => res.data),

  updateProfile: (data: { name?: string; email?: string; avatar?: string }) =>
    http.patch<AuthResponse>("/auth/me", data).then((res) => res.data),

  logout: () => http.post<void>("/auth/logout").then(() => undefined),
};