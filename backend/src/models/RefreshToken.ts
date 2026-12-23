import crypto from "node:crypto";
import mongoose, { Schema, type Model } from "mongoose";

export interface RefreshTokenDocument {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  userAgent?: string;
  ipAddress?: string;
  revokedAt: Date | null;
  createdAt: Date;
}

const refreshTokenSchema = new Schema<RefreshTokenDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String },
    ipAddress: { type: String },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshToken: Model<RefreshTokenDocument> =
  mongoose.models.RefreshToken ||
  mongoose.model<RefreshTokenDocument>("RefreshToken", refreshTokenSchema);

// Hash a raw refresh token with SHA-256 before storing or looking it up.
export function hashRefreshToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

// Atomically claim a still-valid refresh token for rotation.
export async function claimRefreshToken(
  userId: string,
  rawToken: string
): Promise<RefreshTokenDocument | null> {
  const now = new Date();

  return RefreshToken.findOneAndUpdate(
    {
      userId,
      tokenHash: hashRefreshToken(rawToken),
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    { $set: { revokedAt: now } },
    { returnDocument: "after" }
  ).lean();
}

// Revoke one token by its hash for a user.
export async function revokeRefreshToken(
  userId: string,
  rawToken: string
): Promise<void> {
  await RefreshToken.updateOne(
    { userId, tokenHash: hashRefreshToken(rawToken), revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}

// Revoke every active refresh token for a user.
export async function revokeAllRefreshTokens(userId: string): Promise<void> {
  await RefreshToken.updateMany(
    { userId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}
