import crypto from "node:crypto";
import jwt from "jsonwebtoken";

import env from "../../config/env";
import { OAuthExchangeCode } from "../../models/OAuthExchangeCode";
import {
  User,
  type AuthProvider,
  type UserDocument,
} from "../../models/User";
import { OAuthFlowError } from "./errors";
import type { OAuthProfile, OAuthProviderKey } from "./providerContract";

const OAUTH_EXCHANGE_TTL_SECONDS = 60;
const OAUTH_EXCHANGE_PURPOSE = "oauth_exchange";

interface ExchangeCodePayload extends jwt.JwtPayload {
  purpose?: unknown;
}

interface NewOAuthUser {
  name: string;
  email: string;
  authProviders: AuthProvider[];
  googleId?: string;
  githubId?: string;
  avatar?: string;
  emailVerified: boolean;
}

interface LinkUpdate {
  emailVerified: boolean;
  googleId?: string;
  githubId?: string;
  avatar?: string;
}

function providerIdField(
  provider: OAuthProviderKey
): "googleId" | "githubId" {
  return provider === "google" ? "googleId" : "githubId";
}

function isDuplicateKeyError(error: unknown): boolean {
  if (error === null || typeof error !== "object") {
    return false;
  }

  const record = error as { code?: unknown };
  return record.code === 11000;
}

function ensureActive(user: UserDocument): UserDocument {
  if (!user.isActive) {
    throw new OAuthFlowError(
      "oauth_account_disabled",
      "This account has been disabled"
    );
  }

  return user;
}

function normalizeName(profile: OAuthProfile, email: string): string {
  const rawName = profile.name.trim();
  const emailPrefix = email.includes("@")
    ? email.slice(0, email.indexOf("@"))
    : email;
  const fallback = emailPrefix || "User";

  return (rawName || fallback).slice(0, 80);
}

async function linkExistingUser(
  existing: UserDocument,
  profile: OAuthProfile
): Promise<UserDocument> {
  const field = providerIdField(profile.provider);
  const existingProviderId = existing[field];

  if (
    typeof existingProviderId === "string" &&
    existingProviderId.length > 0 &&
    existingProviderId !== profile.providerId
  ) {
    throw new OAuthFlowError(
      "oauth_failed",
      "OAuth provider is already linked to a different account"
    );
  }

  const update: LinkUpdate = { emailVerified: true };

  if (profile.provider === "google") {
    update.googleId = profile.providerId;
  } else {
    update.githubId = profile.providerId;
  }

  if (!existing.avatar && profile.avatar) {
    update.avatar = profile.avatar;
  }

  try {
    const updated = await User.findOneAndUpdate(
      {
        _id: existing._id,
        isActive: true,
        $or: [
          { [field]: { $exists: false } },
          { [field]: null },
          { [field]: profile.providerId },
        ],
      },
      {
        $set: update,
        $addToSet: { authProviders: profile.provider },
      },
      { new: true }
    );

    if (updated) {
      return updated;
    }
  } catch (error) {
    if (!isDuplicateKeyError(error)) {
      throw error;
    }

    const racedByProvider = await User.findOne({
      [field]: profile.providerId,
    });

    if (racedByProvider) {
      return ensureActive(racedByProvider);
    }

    throw new OAuthFlowError(
      "oauth_failed",
      "OAuth provider is already linked to another account"
    );
  }

  const racedByProvider = await User.findOne({ [field]: profile.providerId });

  if (racedByProvider) {
    return ensureActive(racedByProvider);
  }

  throw new OAuthFlowError("oauth_failed", "Could not link OAuth account");
}

// Find by provider ID first, then safely link by verified email, or create new.
export async function findOrLinkOrCreateUser(
  profile: OAuthProfile
): Promise<UserDocument> {
  const field = providerIdField(profile.provider);
  const email = profile.email.trim().toLowerCase();
  const normalizedProfile: OAuthProfile = {
    ...profile,
    email,
    name: normalizeName(profile, email),
  };

  const byProvider = await User.findOne({ [field]: profile.providerId });

  if (byProvider) {
    return ensureActive(byProvider);
  }

  const byEmail = await User.findOne({ email });

  if (byEmail) {
    ensureActive(byEmail);
    return linkExistingUser(byEmail, normalizedProfile);
  }

  const newUser: NewOAuthUser = {
    name: normalizedProfile.name,
    email,
    authProviders: [profile.provider],
    emailVerified: true,
  };

  if (profile.provider === "google") {
    newUser.googleId = profile.providerId;
  } else {
    newUser.githubId = profile.providerId;
  }

  if (normalizedProfile.avatar) {
    newUser.avatar = normalizedProfile.avatar;
  }

  try {
    return await User.create(newUser);
  } catch (error) {
    if (!isDuplicateKeyError(error)) {
      throw error;
    }

    // A concurrent callback may have created or linked this account first.
    const racedByProvider = await User.findOne({
      [field]: profile.providerId,
    });

    if (racedByProvider) {
      return ensureActive(racedByProvider);
    }

    const racedByEmail = await User.findOne({ email });

    if (racedByEmail) {
      ensureActive(racedByEmail);
      return linkExistingUser(racedByEmail, normalizedProfile);
    }

    throw error;
  }
}

// Issue a short-lived single-use JWT carrying only the user id and a jti.
export async function issueOAuthExchangeCode(
  user: UserDocument
): Promise<string> {
  const jti = crypto.randomUUID();
  const expiresAt = new Date(
    Date.now() + OAUTH_EXCHANGE_TTL_SECONDS * 1000
  );
  const code = jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      purpose: OAUTH_EXCHANGE_PURPOSE,
      jti,
    },
    env.jwtSecret,
    { expiresIn: OAUTH_EXCHANGE_TTL_SECONDS }
  );

  await OAuthExchangeCode.create({
    jti,
    userId: user._id,
    expiresAt,
  });

  return code;
}

// Verify and atomically consume the exchange code; returns the user id.
export async function consumeOAuthExchangeCode(
  code: string
): Promise<string | null> {
  let decoded: string | jwt.JwtPayload;

  try {
    decoded = jwt.verify(code, env.jwtSecret);
  } catch {
    return null;
  }

  if (typeof decoded === "string") {
    return null;
  }

  const payload = decoded as ExchangeCodePayload;

  if (
    payload.purpose !== OAUTH_EXCHANGE_PURPOSE ||
    typeof payload.sub !== "string" ||
    typeof payload.jti !== "string"
  ) {
    return null;
  }

  const record = await OAuthExchangeCode.findOneAndDelete({
    jti: payload.jti,
    userId: payload.sub,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    return null;
  }

  return payload.sub;
}
