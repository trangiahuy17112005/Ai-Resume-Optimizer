import crypto from "node:crypto";
import type { Request, Response } from "express";

import env from "../../config/env";
import type { OAuthProviderKey } from "./providerContract";

export const OAUTH_STATE_COOKIE = "arr_oauth_state";
export const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

interface ParsedState {
  provider: string;
  state: string;
}

function sameSiteValue(): "none" | "lax" {
  return env.isProd ? "none" : "lax";
}

function clearStateCookie(res: Response): void {
  res.clearCookie(OAUTH_STATE_COOKIE, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: sameSiteValue(),
    path: "/api/auth",
  });
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

// Create a random state bound to its provider in a one-time HttpOnly cookie.
export function issueState(res: Response, provider: OAuthProviderKey): string {
  const state = crypto.randomBytes(32).toString("hex");

  res.cookie(OAUTH_STATE_COOKIE, `${provider}.${state}`, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: sameSiteValue(),
    path: "/api/auth",
    maxAge: OAUTH_STATE_TTL_MS,
  });

  return state;
}

// Read the state cookie and clear it immediately so it cannot be replayed.
function takeStateCookie(req: Request, res: Response): ParsedState | null {
  const cookies: Record<string, unknown> | undefined = req.cookies;
  const cookieValue = cookies ? cookies[OAUTH_STATE_COOKIE] : undefined;
  clearStateCookie(res);

  if (typeof cookieValue !== "string") {
    return null;
  }

  const separatorIndex = cookieValue.indexOf(".");

  if (separatorIndex <= 0 || separatorIndex === cookieValue.length - 1) {
    return null;
  }

  return {
    provider: cookieValue.slice(0, separatorIndex),
    state: cookieValue.slice(separatorIndex + 1),
  };
}

// Validate the callback state against the one-time cookie for this provider.
export function verifyState(
  req: Request,
  res: Response,
  expectedProvider: OAuthProviderKey
): boolean {
  const stored = takeStateCookie(req, res);
  const received = req.query.state;

  if (!stored || stored.provider !== expectedProvider) {
    return false;
  }

  if (typeof received !== "string") {
    return false;
  }

  return safeEqual(stored.state, received);
}
