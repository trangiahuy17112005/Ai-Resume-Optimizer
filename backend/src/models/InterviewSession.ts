import mongoose, { Schema, type Model } from "mongoose";

export type InterviewSessionType = "technical" | "hr";
export type InterviewSessionStatus = "in_progress" | "completed";

export interface InterviewQuestionDocument {
  id: string;
  question: string;
  category: string;
  purpose: string;
  answerOutline: string;
}

export interface InterviewAnswerDocument {
  questionId: string;
  answer: string;
  feedback: string;
  score: number | null;
}

export interface InterviewSessionDocument {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  versionId: mongoose.Types.ObjectId;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  sessionType: InterviewSessionType;
  status: InterviewSessionStatus;
  questions: InterviewQuestionDocument[];
  answers: InterviewAnswerDocument[];
  overallScore: number | null;
  strengths: string[];
  weaknesses: string[];
  generalTips: string[];
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<InterviewQuestionDocument>(
  {
    id: { type: String, required: true, trim: true },
    question: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    purpose: { type: String, required: true, trim: true },
    answerOutline: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const answerSchema = new Schema<InterviewAnswerDocument>(
  {
    questionId: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    feedback: { type: String, default: "", trim: true },
    score: { type: Number, default: null, min: 0, max: 100 },
  },
  { _id: false }
);

const interviewSessionSchema = new Schema<InterviewSessionDocument>(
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
    companyName: { type: String, default: "", trim: true, maxlength: 120 },
    jobDescription: { type: String, default: "", trim: true, maxlength: 20000 },
    sessionType: {
      type: String,
      enum: ["technical", "hr"],
      required: true,
    },
    status: {
      type: String,
      enum: ["in_progress", "completed"],
      default: "in_progress",
      required: true,
    },
    questions: { type: [questionSchema], default: [] },
    answers: { type: [answerSchema], default: [] },
    overallScore: { type: Number, default: null, min: 0, max: 100 },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    generalTips: { type: [String], default: [] },
  },
  { timestamps: true }
);

interviewSessionSchema.index({ userId: 1, createdAt: -1 });

export const InterviewSession: Model<InterviewSessionDocument> =
  mongoose.models.InterviewSession ||
  mongoose.model<InterviewSessionDocument>(
    "InterviewSession",
    interviewSessionSchema
  );
