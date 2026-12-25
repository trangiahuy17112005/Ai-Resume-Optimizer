import { apiBaseUrl, apiClient } from "./client";
import type {
  AuthResponse,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginCredentials,
  MessageResponse,
  OAuthExchangePayload,
  OAuthProvider,
  ProfileUpdatePayload,
  RegisterCredentials,
  ResetPasswordPayload,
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

  forgotPassword: async (data: ForgotPasswordPayload): Promise<void> => {
    await apiClient.post<MessageResponse>("/auth/forgot-password", data);
  },

  resetPassword: async (data: ResetPasswordPayload): Promise<void> => {
    await apiClient.post<MessageResponse>("/auth/reset-password", data);
  },

  exchangeOAuthCode: (data: OAuthExchangePayload): Promise<AuthResponse> =>
    apiClient
      .post<AuthResponse>("/auth/oauth/exchange", data, {
        skipAuthRefresh: true,
      })
      .then((res) => res.data),

  startOAuth: (provider: OAuthProvider): void => {
    const baseUrl = apiBaseUrl.replace(/\/+$/, "");
    window.location.assign(`${baseUrl}/auth/${provider}`);
  },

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
