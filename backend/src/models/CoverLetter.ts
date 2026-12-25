import mongoose, { Schema, type Model } from "mongoose";

export type CoverLetterTone = "professional" | "formal" | "creative";

export interface CoverLetterDocument {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  versionId: mongoose.Types.ObjectId;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  tone: CoverLetterTone;
  content: string;
  keyHighlights: string[];
  createdAt: Date;
  updatedAt: Date;
}

const coverLetterSchema = new Schema<CoverLetterDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    resumeId: {
      type: Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
      index: true,
    },
    versionId: {
      type: Schema.Types.ObjectId,
      ref: "ResumeVersion",
      required: true,
    },
    jobTitle: { type: String, required: true, trim: true, maxlength: 120 },
    companyName: { type: String, required: true, trim: true, maxlength: 120 },
    jobDescription: {
      type: String,
      default: "",
      trim: true,
      maxlength: 20000,
    },
    tone: {
      type: String,
      enum: ["professional", "formal", "creative"],
      default: "professional",
      required: true,
    },
    content: { type: String, required: true, maxlength: 30000 },
    keyHighlights: { type: [String], default: [] },
  },
  { timestamps: true }
);

coverLetterSchema.index({ userId: 1, createdAt: -1 });

export const CoverLetter: Model<CoverLetterDocument> =
  mongoose.models.CoverLetter ||
  mongoose.model<CoverLetterDocument>("CoverLetter", coverLetterSchema);
