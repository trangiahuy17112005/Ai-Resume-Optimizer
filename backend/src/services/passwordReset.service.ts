import crypto from "node:crypto";

import bcrypt from "bcrypt";

import { revokeAllRefreshTokens } from "../models/RefreshToken";
import { User } from "../models/User";
import ApiError from "../utils/ApiError";
import { sendPasswordResetEmail } from "./email.service";

export const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  token: string;
  newPassword: string;
}

function generateResetToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function hashResetToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// Store only a hash of the token; the raw value goes only into the emailed link.
export async function requestPasswordReset(
  input: ForgotPasswordInput
): Promise<void> {
  const email = input.email.trim().toLowerCase();
  const user = await User.findOne({ email, isActive: true }).select(
    "name email"
  );

  if (!user) {
    return;
  }

  const token = generateResetToken();
  const tokenHash = hashResetToken(token);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  const updated = await User.updateOne(
    { _id: user._id, isActive: true },
    {
      $set: {
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: expiresAt,
      },
    }
  );

  if (updated.matchedCount === 0) {
    return;
  }

  try {
    await sendPasswordResetEmail(user.email, token, user.name);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Failed to send password reset email:", message);

    // Only invalidate this token if a newer request has not replaced it.
    await User.updateOne(
      { _id: user._id, resetPasswordTokenHash: tokenHash },
      {
        $unset: {
          resetPasswordTokenHash: 1,
          resetPasswordExpiresAt: 1,
        },
      }
    ).catch((clearError: unknown) => {
      const clearMessage =
        clearError instanceof Error ? clearError.message : String(clearError);
      console.error("Failed to clear unused reset token:", clearMessage);
    });
  }
}

// Consume the token atomically, set the new password, and revoke all sessions.
export async function resetPassword(
  input: ResetPasswordInput
): Promise<void> {
  const tokenHash = hashResetToken(input.token.trim());
  const passwordHash = await bcrypt.hash(input.newPassword, 10);
  const updatedUser = await User.findOneAndUpdate(
    {
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
      isActive: true,
    },
    {
      $set: { passwordHash },
      $addToSet: { authProviders: "local" },
      $unset: {
        resetPasswordTokenHash: 1,
        resetPasswordExpiresAt: 1,
      },
    },
    { new: true }
  ).select("_id");

  if (!updatedUser) {
    throw ApiError.badRequest("Invalid or expired password reset token");
  }

  try {
    await revokeAllRefreshTokens(updatedUser._id.toString());
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Failed to revoke sessions after password reset:", message);
  }
}
