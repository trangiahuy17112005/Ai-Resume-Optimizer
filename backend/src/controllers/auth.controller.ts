import type { Request, Response } from "express";

import {
  changePassword,
  exchangeOAuthCode,
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshUserSession,
  registerUser,
  updateProfile,
} from "../services/auth.service";
import {
  requestPasswordReset,
  resetPassword as resetPasswordWithToken,
} from "../services/passwordReset.service";
import { clearAuthCookies } from "../services/token.service";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  OAuthExchangeInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from "../validators/auth";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";

export const register = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = await registerUser(req.body as RegisterInput, req, res);
    res.status(201).json({ user });
  }
);

export const login = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = await loginUser(req.body as LoginInput, req, res);
    res.json({ user });
  }
);

export const refresh = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = await refreshUserSession(req, res);
    res.json({ user });
  }
);

export const logout = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    await logoutUser(req, res);
    res.json({ message: "Logged out" });
  }
);

export const me = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const user = await getCurrentUser(req.user.id);
    res.json({ user });
  }
);

export const updateMe = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const user = await updateProfile(req.user.id, req.body as UpdateProfileInput);
    res.json({ user });
  }
);

export const updatePassword = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    await changePassword(
      req.user.id,
      req.body as ChangePasswordInput,
      req,
      res
    );
    res.json({ message: "Password changed" });
  }
);

export const forgotPassword = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    await requestPasswordReset(req.body as ForgotPasswordInput);
    res.json({
      message:
        "If an account with that email exists, a password reset link has been sent.",
    });
  }
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    await resetPasswordWithToken(req.body as ResetPasswordInput);
    clearAuthCookies(res);
    res.json({ message: "Password reset successful" });
  }
);

export const exchangeOAuth = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const input = req.body as OAuthExchangeInput;
    const user = await exchangeOAuthCode(input.code, req, res);
    res.json({ user });
  }
);
