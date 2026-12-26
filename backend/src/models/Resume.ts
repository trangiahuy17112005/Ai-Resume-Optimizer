import mongoose, { Schema, type Model } from "mongoose";

export type ResumeFileType = "pdf" | "docx";
export type ResumeStatus = "draft" | "analyzing" | "ready" | "failed";

export interface ResumeDocument {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  fileName: string;
  fileType: ResumeFileType;
  filePath: string;
  filePublicId: string | null;
  fileUrl: string | null;
  content: string;
  skills: string[];
  status: ResumeStatus;
  score: number;
  currentVersionId: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const resumeSchema = new Schema<ResumeDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    fileName: { type: String, required: true },
    fileType: { type: String, enum: ["pdf", "docx"], required: true },
    filePath: { type: String, default: "" },
    filePublicId: { type: String, default: null },
    fileUrl: { type: String, default: null },
    content: { type: String, default: "" },
    skills: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["draft", "analyzing", "ready", "failed"],
      default: "draft",
    },
    score: { type: Number, default: 0 },
    currentVersionId: {
      type: Schema.Types.ObjectId,
      ref: "ResumeVersion",
      default: null,
    },
  },
  { timestamps: true }
);

resumeSchema.index({ userId: 1, updatedAt: -1 });

export const Resume: Model<ResumeDocument> =
  mongoose.models.Resume || mongoose.model<ResumeDocument>("Resume", resumeSchema);
