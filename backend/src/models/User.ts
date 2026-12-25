import mongoose, { Schema, type Model } from "mongoose";

export type UserRole = "user" | "admin";
export type AuthProvider = "local" | "google" | "github";

export interface UserDocument {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  isActive: boolean;
  avatar?: string;
  authProviders: AuthProvider[];
  googleId?: string;
  githubId?: string;
  emailVerified: boolean;
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: { type: String, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isActive: { type: Boolean, default: true },
    avatar: { type: String, trim: true },
    authProviders: {
      type: [String],
      enum: ["local", "google", "github"],
      default: ["local"],
    },
    googleId: { type: String },
    githubId: { type: String },
    emailVerified: { type: Boolean, default: false },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.index({ googleId: 1 }, { unique: true, sparse: true });
userSchema.index({ githubId: 1 }, { unique: true, sparse: true });
userSchema.index({ resetPasswordTokenHash: 1 }, { sparse: true });

export const User: Model<UserDocument> =
  mongoose.models.User ||
  mongoose.model<UserDocument>("User", userSchema);
