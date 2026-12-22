import type { Request, Response } from "express";

import {
  changePassword,
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshUserSession,
  registerUser,
  updateProfile,
} from "../services/auth.service";
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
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
