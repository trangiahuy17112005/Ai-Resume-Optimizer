import mongoose, { Schema, type Model } from "mongoose";

export type ResumeVersionSourceType = "upload" | "rewrite";

export interface ResumeVersionDocument {
  _id: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  label: string;
  title: string;
  sourceType: ResumeVersionSourceType;
  content: string;
  parsedSections?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const resumeVersionSchema = new Schema<ResumeVersionDocument>(
  {
    resumeId: {
      type: Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    label: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    sourceType: {
      type: String,
      enum: ["upload", "rewrite"],
      default: "upload",
    },
    content: { type: String, default: "" },
    parsedSections: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

resumeVersionSchema.index({ resumeId: 1, createdAt: 1 });

export const ResumeVersion: Model<ResumeVersionDocument> =
  mongoose.models.ResumeVersion ||
  mongoose.model<ResumeVersionDocument>("ResumeVersion", resumeVersionSchema);
