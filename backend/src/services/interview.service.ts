import mongoose from "mongoose";

import { InterviewSession } from "../models/InterviewSession";
import { Resume } from "../models/Resume";
import { ResumeVersion } from "../models/ResumeVersion";
import {
  getInterviewEvaluationPrompt,
  getInterviewQuestionsPrompt,
} from "../prompts/interview.prompt";
import ApiError from "../utils/ApiError";
import { log } from "./activity.service";
import { generateJson } from "./ai.client";
import {
  interviewEvaluationOutputSchema,
  interviewQuestionsOutputSchema,
  isValidObjectId,
} from "../validators/interview";
import type {
  CreateInterviewInput,
  InterviewEvaluationOutput,
  InterviewQuestionsOutput,
  SubmitInterviewAnswersInput,
} from "../validators/interview";
import type {
  InterviewAnswerDocument,
  InterviewQuestionDocument,
  InterviewSessionStatus,
  InterviewSessionType,
} from "../models/InterviewSession";

export interface SerializedInterviewQuestion {
  id: string;
  question: string;
  category: string;
  purpose: string;
  answerOutline: string;
}

export interface SerializedInterviewAnswer {
  questionId: string;
  answer: string;
  feedback: string;
  score: number | null;
}

export interface SerializedInterviewSession {
  id: string;
  resumeId: string;
  versionId: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  sessionType: InterviewSessionType;
  status: InterviewSessionStatus;
  questions: SerializedInterviewQuestion[];
  answers: SerializedInterviewAnswer[];
  overallScore: number | null;
  strengths: string[];
  weaknesses: string[];
  generalTips: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InterviewStats {
  totalSessions: number;
  completedSessions: number;
  averageScore: number;
}

interface InterviewSessionSource {
  _id: mongoose.Types.ObjectId;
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

function serializeInterviewSession(
  session: InterviewSessionSource
): SerializedInterviewSession {
  return {
    id: session._id.toString(),
    resumeId: session.resumeId.toString(),
    versionId: session.versionId.toString(),
    jobTitle: session.jobTitle,
    companyName: session.companyName,
    jobDescription: session.jobDescription,
    sessionType: session.sessionType,
    status: session.status,
    questions: session.questions.map((question) => ({
      id: question.id,
      question: question.question,
      category: question.category,
      purpose: question.purpose,
      answerOutline: question.answerOutline,
    })),
    answers: session.answers.map((answer) => ({
      questionId: answer.questionId,
      answer: answer.answer,
      feedback: answer.feedback,
      score: answer.score !== null ? answer.score : null,
    })),
    overallScore: session.overallScore !== null ? session.overallScore : null,
    strengths: session.strengths,
    weaknesses: session.weaknesses,
    generalTips: session.generalTips,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  };
}

function dedupeStrings(values: string[], limit: number): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    const trimmed = value.trim();
    const key = trimmed.toLowerCase();

    if (!trimmed || seen.has(key)) {
      continue;
    }

    seen.add(key);
    result.push(trimmed);

    if (result.length >= limit) {
      break;
    }
  }

  return result;
}

function parseQuestionsOutput(response: unknown): InterviewQuestionDocument[] {
  const parsed = interviewQuestionsOutputSchema.safeParse(response);

  if (!parsed.success) {
    console.error(
      "[Interview] AI questions failed schema validation",
      parsed.error.issues.map(({ path, message }) => ({
        path: path.join("."),
        message,
      }))
    );
    throw new ApiError(
      502,
      "The AI returned invalid interview questions. Please try again."
    );
  }

  const output: InterviewQuestionsOutput = parsed.data;
  return output.questions.slice(0, 8).map((question, index) => ({
    id: `q${index + 1}`,
    question: question.question.trim(),
    category: question.category.trim(),
    purpose: question.purpose.trim(),
    answerOutline: question.answerOutline.trim(),
  }));
}

function parseEvaluationOutput(
  response: unknown
): InterviewEvaluationOutput {
  const parsed = interviewEvaluationOutputSchema.safeParse(response);

  if (!parsed.success) {
    console.error(
      "[Interview] AI evaluation failed schema validation",
      parsed.error.issues.map(({ path, message }) => ({
        path: path.join("."),
        message,
      }))
    );
    throw new ApiError(
      502,
      "The AI returned invalid interview feedback. Please try again."
    );
  }

  return parsed.data;
}

async function findOwnedResume(userId: string, resumeId: string) {
  if (!isValidObjectId(resumeId)) {
    throw ApiError.notFound("Resume not found");
  }

  const resume = await Resume.findOne({ _id: resumeId, userId }).lean();

  if (!resume) {
    throw ApiError.notFound("Resume not found");
  }

  return resume;
}

async function findOwnedVersion(
  userId: string,
  resumeId: mongoose.Types.ObjectId,
  versionId: string
) {
  if (!isValidObjectId(versionId)) {
    throw ApiError.notFound("Resume version not found");
  }

  const version = await ResumeVersion.findOne({
    _id: versionId,
    resumeId,
    userId,
  }).lean();

  if (!version) {
    throw ApiError.notFound("Resume version not found");
  }

  return version;
}

async function resolveResumeVersion(
  userId: string,
  resumeId: string,
  versionId?: string
) {
  const resume = await findOwnedResume(userId, resumeId);
  const resolvedVersionId =
    versionId || (resume.currentVersionId ? resume.currentVersionId.toString() : "");

  if (!resolvedVersionId) {
    throw ApiError.badRequest("This resume does not have a version to use.");
  }

  const version = await findOwnedVersion(userId, resume._id, resolvedVersionId);
  const resumeText = version.content.trim();

  if (resumeText.length < 30) {
    throw ApiError.badRequest(
      "This resume has no readable text. Please upload a text-based PDF or DOCX."
    );
  }

  return { resume, version, resumeText };
}

async function findOwnedSession(userId: string, sessionId: string) {
  if (!isValidObjectId(sessionId)) {
    throw ApiError.notFound("Interview session not found");
  }

  const session = await InterviewSession.findOne({
    _id: sessionId,
    userId,
  });

  if (!session) {
    throw ApiError.notFound("Interview session not found");
  }

  return session;
}

// Generate interview questions with AI and save a new in-progress session.
export async function createInterviewSession(
  userId: string,
  input: CreateInterviewInput
): Promise<SerializedInterviewSession> {
  const { resume, version, resumeText } = await resolveResumeVersion(
    userId,
    input.resumeId,
    input.versionId
  );
  const jobTitle = input.jobTitle.trim();
  const companyName = input.companyName ? input.companyName.trim() : "";
  const jobDescription = input.jobDescription ? input.jobDescription.trim() : "";
  const response = await generateJson(
    getInterviewQuestionsPrompt({
      resumeText,
      jobTitle,
      companyName,
      jobDescription,
      sessionType: input.sessionType,
    })
  );
  const questions = parseQuestionsOutput(response);
  const session = await InterviewSession.create({
    userId,
    resumeId: resume._id,
    versionId: version._id,
    jobTitle,
    companyName,
    jobDescription,
    sessionType: input.sessionType,
    status: "in_progress",
    questions,
    answers: [],
    overallScore: null,
    strengths: [],
    weaknesses: [],
    generalTips: [],
  });

  const sessionTypeLabel = input.sessionType === "hr" ? "HR" : "Technical";
  await log(userId, {
    type: "interview",
    title: "Mock interview started",
    subtitle: `${jobTitle} · ${sessionTypeLabel} · ${questions.length} questions`,
    label: "Interview",
    resumeId: resume._id.toString(),
    metadata: {
      sessionId: session._id.toString(),
      sessionType: input.sessionType,
    },
  });

  return serializeInterviewSession(session);
}

// List all saved interview sessions for the current user, newest first.
export async function listInterviewSessions(
  userId: string
): Promise<SerializedInterviewSession[]> {
  const sessions = await InterviewSession.find({ userId })
    .sort({ createdAt: -1 })
    .lean();

  return sessions.map(serializeInterviewSession);
}

// Load one owned interview session.
export async function getInterviewSession(
  userId: string,
  sessionId: string
): Promise<SerializedInterviewSession> {
  const session = await findOwnedSession(userId, sessionId);
  return serializeInterviewSession(session);
}

// Save or update a batch of answers for an in-progress interview session.
export async function submitInterviewAnswers(
  userId: string,
  sessionId: string,
  input: SubmitInterviewAnswersInput
): Promise<SerializedInterviewSession> {
  const session = await findOwnedSession(userId, sessionId);

  if (session.status === "completed") {
    throw ApiError.badRequest("This interview session is already completed.");
  }

  const questionIds = new Set(session.questions.map((question) => question.id));
  for (const item of input.answers) {
    if (!questionIds.has(item.questionId)) {
      throw ApiError.badRequest(`Unknown question: ${item.questionId}`);
    }
  }

  const existing = new Map<string, InterviewAnswerDocument>();
  for (const answer of session.answers) {
    existing.set(answer.questionId, {
      questionId: answer.questionId,
      answer: answer.answer,
      feedback: answer.feedback,
      score: answer.score !== null ? answer.score : null,
    });
  }

  for (const item of input.answers) {
    existing.set(item.questionId, {
      questionId: item.questionId,
      answer: item.answer.trim(),
      feedback: "",
      score: null,
    });
  }

  const nextAnswers: InterviewAnswerDocument[] = [];
  for (const question of session.questions) {
    const found = existing.get(question.id);
    if (found) {
      nextAnswers.push(found);
    }
  }

  session.answers = nextAnswers;
  await session.save();
  return serializeInterviewSession(session);
}

// Evaluate all answers with AI, save per-question feedback and overall summary.
export async function completeInterviewSession(
  userId: string,
  sessionId: string
): Promise<SerializedInterviewSession> {
  const session = await findOwnedSession(userId, sessionId);

  if (session.status === "completed") {
    return serializeInterviewSession(session);
  }

  const answerByQuestion = new Map<string, string>();
  for (const answer of session.answers) {
    answerByQuestion.set(answer.questionId, answer.answer.trim());
  }

  const missing = session.questions.filter((question) => {
    const answer = answerByQuestion.get(question.id);
    return !answer || answer.length === 0;
  });

  if (missing.length > 0) {
    throw ApiError.badRequest(
      "Answer all questions before completing the interview session."
    );
  }

  const version = await ResumeVersion.findOne({
    _id: session.versionId,
    resumeId: session.resumeId,
    userId,
  }).lean();
  const resumeText = version && version.content ? version.content.trim() : "";
  const evaluationAnswers = session.questions.map((question) => {
    const answer = answerByQuestion.get(question.id);
    return {
      questionId: question.id,
      question: question.question,
      answer: answer ? answer : "",
    };
  });
  const response = await generateJson(
    getInterviewEvaluationPrompt({
      resumeText,
      jobTitle: session.jobTitle,
      companyName: session.companyName,
      jobDescription: session.jobDescription,
      sessionType: session.sessionType,
      answers: evaluationAnswers,
    })
  );
  const evaluation = parseEvaluationOutput(response);
  const feedbackByQuestion = new Map<
    string,
    { feedback: string; score: number }
  >();
  for (const item of evaluation.answers) {
    feedbackByQuestion.set(item.questionId, {
      feedback: item.feedback.trim(),
      score: item.score,
    });
  }

  session.answers = session.questions.map((question) => {
    const answer = answerByQuestion.get(question.id);
    const feedback = feedbackByQuestion.get(question.id);
    return {
      questionId: question.id,
      answer: answer ? answer : "",
      feedback: feedback
        ? feedback.feedback
        : "No detailed feedback was returned for this answer.",
      score: feedback ? feedback.score : null,
    };
  });
  session.overallScore = evaluation.overallScore;
  session.strengths = dedupeStrings(evaluation.strengths, 5);
  session.weaknesses = dedupeStrings(evaluation.weaknesses, 5);
  session.generalTips = dedupeStrings(evaluation.generalTips, 6);
  session.status = "completed";
  await session.save();

  const companyPrefix =
    session.companyName.length > 0 ? ` · ${session.companyName}` : "";
  await log(userId, {
    type: "interview",
    title: "Mock interview completed",
    subtitle: `${session.jobTitle}${companyPrefix} · Score ${evaluation.overallScore}/100`,
    label: `${evaluation.overallScore}/100`,
    resumeId: session.resumeId.toString(),
    metadata: {
      sessionId: session._id.toString(),
      overallScore: evaluation.overallScore,
    },
  });

  return serializeInterviewSession(session);
}

// Compute total/completed session counts and average overall score.
export async function getInterviewStats(
  userId: string
): Promise<InterviewStats> {
  const sessions = await InterviewSession.find({ userId })
    .select("status overallScore")
    .lean();
  const completed = sessions.filter(
    (session) => session.status === "completed"
  );
  const scored = completed.filter(
    (session) => session.overallScore !== null && session.overallScore !== undefined
  );
  const totalScore = scored.reduce((sum, session) => {
    const score = session.overallScore;
    return sum + (score !== null && score !== undefined ? score : 0);
  }, 0);

  return {
    totalSessions: sessions.length,
    completedSessions: completed.length,
    averageScore:
      scored.length > 0 ? Math.round(totalScore / scored.length) : 0,
  };
}

// Delete one owned interview session.
export async function deleteInterviewSession(
  userId: string,
  sessionId: string
): Promise<void> {
  if (!isValidObjectId(sessionId)) {
    throw ApiError.notFound("Interview session not found");
  }

  const deleted = await InterviewSession.findOneAndDelete({
    _id: sessionId,
    userId,
  }).lean();

  if (!deleted) {
    throw ApiError.notFound("Interview session not found");
  }
}
