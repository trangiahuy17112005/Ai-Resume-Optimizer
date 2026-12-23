import crypto from "node:crypto";
import type { Response } from "express";
import jwt from "jsonwebtoken";

import env from "../config/env";
import {
  RefreshToken,
  hashRefreshToken,
} from "../models/RefreshToken";
import type { UserDocument } from "../models/User";

export interface RefreshTokenPayload extends jwt.JwtPayload {
  sub: string;
  type: "refresh";
  jti: string;
}

// Parse durations such as "15m", "7d", "3600" into seconds.
export function parseDurationSeconds(value: string): number {
  const match = /^(\d+)\s*([smhd])?$/i.exec(value.trim());

  if (!match) {
    return 900;
  }

  const amount = Number(match[1]);
  const unit = match[2] ? match[2].toLowerCase() : "s";

  if (unit === "d") return amount * 86400;
  if (unit === "h") return amount * 3600;
  if (unit === "m") return amount * 60;
  return amount;
}

// Return a typed refresh JWT payload or null when the token is invalid.
export function verifyRefreshToken(token: string): RefreshTokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.refreshTokenSecret);

    if (!decoded || typeof decoded === "string") {
      return null;
    }

    const payload = decoded as Partial<RefreshTokenPayload>;

    if (
      payload.type !== "refresh" ||
      typeof payload.sub !== "string" ||
      typeof payload.jti !== "string"
    ) {
      return null;
    }

    return payload as RefreshTokenPayload;
  } catch {
    return null;
  }
}

// Read the refresh cookie from a request cookie map.
export function readRefreshCookie(
  cookies: Record<string, unknown> | undefined
): string {
  if (!cookies) {
    return "";
  }

  const value = cookies[env.refreshCookieName];
  return typeof value === "string" ? value : "";
}

// Set both auth cookies using HttpOnly cookies scoped to their paths.
export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string
): void {
  const accessMaxAgeMs = parseDurationSeconds(env.jwtExpiresIn) * 1000;
  const refreshMaxAgeMs = env.refreshTokenTtlDays * 24 * 60 * 60 * 1000;
  const sameSite = env.isProd ? ("none" as const) : ("lax" as const);

  res.cookie(env.cookieName, accessToken, {
    httpOnly: true,
    secure: env.isProd,
    sameSite,
    path: "/",
    maxAge: accessMaxAgeMs,
  });

  res.cookie(env.refreshCookieName, refreshToken, {
    httpOnly: true,
    secure: env.isProd,
    sameSite,
    path: "/api/auth",
    maxAge: refreshMaxAgeMs,
  });
}

// Clear both auth cookies with the same options used when setting them.
export function clearAuthCookies(res: Response): void {
  const sameSite = env.isProd ? ("none" as const) : ("lax" as const);

  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.isProd,
    sameSite,
    path: "/",
  });

  res.clearCookie(env.refreshCookieName, {
    httpOnly: true,
    secure: env.isProd,
    sameSite,
    path: "/api/auth",
  });
}

// Issue an access JWT and a rotated refresh JWT, storing only the refresh hash.
export async function issueSession(
  user: UserDocument,
  res: Response,
  userAgent?: string,
  ipAddress?: string
): Promise<void> {
  const userId = user._id.toString();
  const accessSeconds = parseDurationSeconds(env.jwtExpiresIn);
  const refreshSeconds = env.refreshTokenTtlDays * 24 * 60 * 60;

  const accessToken = jwt.sign(
    { sub: userId, email: user.email, role: user.role },
    env.jwtSecret,
    { expiresIn: accessSeconds }
  );

  const refreshToken = jwt.sign(
    {
      sub: userId,
      email: user.email,
      type: "refresh",
      jti: crypto.randomUUID(),
    },
    env.refreshTokenSecret,
    { expiresIn: refreshSeconds }
  );

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: new Date(Date.now() + refreshSeconds * 1000),
    userAgent: userAgent ? userAgent.slice(0, 500) : undefined,
    ipAddress: ipAddress ? ipAddress.slice(0, 100) : undefined,
    revokedAt: null,
  });

  setAuthCookies(res, accessToken, refreshToken);
}
