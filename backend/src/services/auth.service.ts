import bcrypt from "bcrypt";
import type { Request, Response } from "express";

import env from "../config/env";
import {
  claimRefreshToken,
  revokeAllRefreshTokens,
  revokeRefreshToken,
} from "../models/RefreshToken";
import { User, type AuthProvider, type UserDocument, type UserRole } from "../models/User";
import ApiError from "../utils/ApiError";
import { toId } from "../utils/ownership";
import { consumeOAuthExchangeCode } from "./oauth/oauth.service";
import {
  clearAuthCookies,
  issueSession,
  readRefreshCookie,
  verifyRefreshToken,
} from "./token.service";

export interface SerializedUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  authProviders: AuthProvider[];
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  avatar?: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

// Convert a user document into the safe response shape.
export function serializeUser(user: UserDocument): SerializedUser {
  const result: SerializedUser = {
    id: toId(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    authProviders: user.authProviders,
  };

  if (user.avatar) {
    result.avatar = user.avatar;
  }

  return result;
}

function requestMeta(req: Request): { userAgent?: string; ipAddress?: string } {
  const userAgent = req.get("user-agent");
  const ipAddress = req.ip;

  return {
    userAgent: userAgent ? userAgent : undefined,
    ipAddress: ipAddress ? ipAddress : undefined,
  };
}

// Create a local account and start its session.
export async function registerUser(
  input: RegisterInput,
  req: Request,
  res: Response
): Promise<SerializedUser> {
  const email = input.email.toLowerCase().trim();
  const existing = await User.findOne({ email }).lean();

  if (existing) {
    throw ApiError.conflict("A user with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await User.create({
    name: input.name.trim(),
    email,
    passwordHash,
    authProviders: ["local"],
  });

  const meta = requestMeta(req);
  await issueSession(user, res, meta.userAgent, meta.ipAddress);

  return serializeUser(user);
}

// Verify local credentials and start a session.
export async function loginUser(
  input: LoginInput,
  req: Request,
  res: Response
): Promise<SerializedUser> {
  const email = input.email.toLowerCase().trim();
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user || !user.passwordHash) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);

  if (!valid) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  if (!user.isActive) {
    throw ApiError.forbidden("This account has been disabled");
  }

  const meta = requestMeta(req);
  await issueSession(user, res, meta.userAgent, meta.ipAddress);

  return serializeUser(user);
}

// Rotate the refresh token and issue a fresh access token.
export async function refreshUserSession(
  req: Request,
  res: Response
): Promise<SerializedUser> {
  const rawToken = readRefreshCookie(req.cookies);

  if (!rawToken) {
    throw ApiError.unauthorized("Invalid refresh token");
  }

  const payload = verifyRefreshToken(rawToken);

  if (!payload) {
    throw ApiError.unauthorized("Invalid refresh token");
  }

  const claimed = await claimRefreshToken(payload.sub, rawToken);

  // Another tab may have rotated the cookie concurrently; do not clear it.
  if (!claimed) {
    throw ApiError.unauthorized("Invalid refresh token");
  }

  const user = await User.findById(payload.sub);

  if (!user || !user.isActive) {
    throw ApiError.unauthorized("Invalid refresh token");
  }

  const meta = requestMeta(req);
  await issueSession(user, res, meta.userAgent, meta.ipAddress);

  return serializeUser(user);
}

// Revoke the current refresh token and clear cookies.
export async function logoutUser(req: Request, res: Response): Promise<void> {
  const rawToken = readRefreshCookie(req.cookies);

  if (rawToken) {
    const payload = verifyRefreshToken(rawToken);

    if (payload) {
      await revokeRefreshToken(payload.sub, rawToken);
    }
  }

  clearAuthCookies(res);
}

// Return the current user from the database.
export async function getCurrentUser(userId: string): Promise<SerializedUser> {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw ApiError.unauthorized("Authentication required");
  }

  return serializeUser(user);
}

// Update allowed profile fields only.
export async function updateProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<SerializedUser> {
  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw ApiError.unauthorized("Authentication required");
  }

  const update: {
    name?: string;
    email?: string;
    emailVerified?: boolean;
    avatar?: string;
  } = {};

  if (input.name != null) {
    update.name = input.name.trim();
  }

  if (input.email != null) {
    const email = input.email.toLowerCase().trim();

    if (email !== user.email) {
      const existing = await User.findOne({ email, _id: { $ne: user._id } }).lean();

      if (existing) {
        throw ApiError.conflict("A user with this email already exists");
      }

      update.email = email;
      update.emailVerified = false;
    }
  }

  if (input.avatar != null) {
    update.avatar = input.avatar.trim();
  }

  const updated = await User.findByIdAndUpdate(
    userId,
    { $set: update },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw ApiError.unauthorized("Authentication required");
  }

  return serializeUser(updated);
}

// Verify the old password, update it, and revoke every other session.
export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
  req: Request,
  res: Response
): Promise<void> {
  const user = await User.findById(userId).select("+passwordHash");

  if (!user || !user.isActive) {
    throw ApiError.unauthorized("Authentication required");
  }

  if (!user.passwordHash) {
    throw ApiError.badRequest("Password change is not available for this account");
  }

  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash);

  if (!valid) {
    throw ApiError.badRequest("Current password is incorrect");
  }

  user.passwordHash = await bcrypt.hash(input.newPassword, 10);
  await user.save();
  await revokeAllRefreshTokens(userId);

  const meta = requestMeta(req);
  await issueSession(user, res, meta.userAgent, meta.ipAddress);
}

// Exchange a single-use OAuth code for the same HttpOnly session cookies as login.
export async function exchangeOAuthCode(
  code: string,
  req: Request,
  res: Response
): Promise<SerializedUser> {
  const userId = await consumeOAuthExchangeCode(code);

  if (!userId) {
    throw ApiError.unauthorized("Invalid or expired OAuth exchange code");
  }

  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw ApiError.unauthorized("Invalid or expired OAuth exchange code");
  }

  const meta = requestMeta(req);
  await issueSession(user, res, meta.userAgent, meta.ipAddress);

  return serializeUser(user);
}

export function cookieName(): string {
  return env.cookieName;
}
