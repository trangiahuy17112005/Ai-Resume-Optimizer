import mongoose, { Schema, type Model } from "mongoose";

export interface JobMatchDocument {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  versionId: mongoose.Types.ObjectId;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  matchScore: number;
  matchingKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  createdAt: Date;
}

const jobMatchSchema = new Schema<JobMatchDocument>(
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
    companyName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      default: "",
    },
    jobDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20000,
    },
    matchScore: { type: Number, required: true, min: 0, max: 100 },
    matchingKeywords: { type: [String], required: true, default: [] },
    missingKeywords: { type: [String], required: true, default: [] },
    suggestions: { type: [String], required: true, default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

jobMatchSchema.index({ userId: 1, createdAt: -1 });
jobMatchSchema.index({ userId: 1, resumeId: 1, createdAt: -1 });

export const JobMatch: Model<JobMatchDocument> =
  mongoose.models.JobMatch ||
  mongoose.model<JobMatchDocument>("JobMatch", jobMatchSchema);
