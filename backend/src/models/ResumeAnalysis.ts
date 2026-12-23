import mongoose, { Schema, type Model } from "mongoose";

export type AnalysisSeverity = "low" | "medium" | "high";

export interface ResumeAnalysisIssue {
  title: string;
  severity: AnalysisSeverity;
  explanation: string;
  fix: string;
}

export interface ResumeBulletRewrite {
  id: string;
  section: string;
  original: string;
  rewritten: string;
  rationale: string;
}

export interface ResumeAnalysisDocument {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  versionId: mongoose.Types.ObjectId;
  atsScore: number;
  summary: string;
  model: string;
  scoreBreakdown: {
    keywords: number;
    formatting: number;
    impact: number;
    clarity: number;
  };
  issues: ResumeAnalysisIssue[];
  strengths: string[];
  keywordsPresent: string[];
  keywordsMissing: string[];
  bulletRewrites: ResumeBulletRewrite[];
  targetRole?: string;
  createdAt: Date;
  updatedAt: Date;
}

const issueSchema = new Schema<ResumeAnalysisIssue>(
  {
    title: { type: String, required: true },
    severity: { type: String, enum: ["low", "medium", "high"], required: true },
    explanation: { type: String, required: true },
    fix: { type: String, required: true },
  },
  { _id: false }
);

const bulletRewriteSchema = new Schema<ResumeBulletRewrite>(
  {
    id: { type: String, required: true },
    section: { type: String, required: true },
    original: { type: String, required: true },
    rewritten: { type: String, required: true },
    rationale: { type: String, required: true },
  },
  { _id: false }
);

const resumeAnalysisSchema = new Schema<ResumeAnalysisDocument>(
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
    atsScore: { type: Number, required: true, min: 0, max: 100 },
    summary: { type: String, required: true },
    model: { type: String, required: true },
    scoreBreakdown: {
      keywords: { type: Number, required: true, min: 0, max: 25 },
      formatting: { type: Number, required: true, min: 0, max: 25 },
      impact: { type: Number, required: true, min: 0, max: 25 },
      clarity: { type: Number, required: true, min: 0, max: 25 },
    },
    issues: { type: [issueSchema], required: true, default: [] },
    strengths: { type: [String], required: true, default: [] },
    keywordsPresent: { type: [String], required: true, default: [] },
    keywordsMissing: { type: [String], required: true, default: [] },
    bulletRewrites: { type: [bulletRewriteSchema], required: true, default: [] },
    targetRole: { type: String, trim: true, maxlength: 120 },
  },
  { timestamps: true }
);

resumeAnalysisSchema.index({ versionId: 1, createdAt: -1 });

export const ResumeAnalysis: Model<ResumeAnalysisDocument> =
  mongoose.models.ResumeAnalysis ||
  mongoose.model<ResumeAnalysisDocument>("ResumeAnalysis", resumeAnalysisSchema);
