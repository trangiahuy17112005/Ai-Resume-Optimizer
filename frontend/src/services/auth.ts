import { apiClient } from "./client";
import type {
  AuthResponse,
  ChangePasswordPayload,
  LoginCredentials,
  MessageResponse,
  ProfileUpdatePayload,
  RegisterCredentials,
} from "../types/auth";

export const authApi = {
  me: (): Promise<AuthResponse> =>
    apiClient.get<AuthResponse>("/auth/me").then((res) => res.data),

  login: (data: LoginCredentials): Promise<AuthResponse> =>
    apiClient.post<AuthResponse>("/auth/login", data).then((res) => res.data),

  register: (data: RegisterCredentials): Promise<AuthResponse> =>
    apiClient.post<AuthResponse>("/auth/register", data).then((res) => res.data),

  refresh: (): Promise<AuthResponse> =>
    apiClient
      .post<AuthResponse>("/auth/refresh", {}, { skipAuthRefresh: true })
      .then((res) => res.data),

  updateProfile: (data: ProfileUpdatePayload): Promise<AuthResponse> =>
    apiClient.patch<AuthResponse>("/auth/me", data).then((res) => res.data),

  changePassword: async (data: ChangePasswordPayload): Promise<void> => {
    await apiClient.post<MessageResponse>("/auth/change-password", data);
  },

  logout: (): Promise<void> =>
    apiClient
      .post<MessageResponse>("/auth/logout", {}, { skipAuthRefresh: true })
      .then(() => undefined),
};
