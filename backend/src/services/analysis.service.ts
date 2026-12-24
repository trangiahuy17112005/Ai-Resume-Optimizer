import mongoose from "mongoose";

import env from "../config/env";
import { Resume } from "../models/Resume";
import { ResumeAnalysis } from "../models/ResumeAnalysis";
import { ResumeVersion } from "../models/ResumeVersion";
import { getResumeAnalysisPrompt } from "../prompts/resumeAnalysis.prompt";
import ApiError from "../utils/ApiError";
import { log } from "./activity.service";
import { generateJson } from "./ai.client";
import {
  isValidObjectId,
  resumeAnalysisOutputSchema,
} from "../validators/analysis";
import type { AnalyzeResumeInput } from "../validators/analysis";

export interface SerializedAnalysis {
  id: string;
  resumeId: string;
  versionId: string;
  atsScore: number;
  summary: string;
  model: string;
  scoreBreakdown: {
    keywords: number;
    formatting: number;
    impact: number;
    clarity: number;
  };
  issues: {
    title: string;
    severity: "low" | "medium" | "high";
    explanation: string;
    fix: string;
  }[];
  strengths: string[];
  keywordsPresent: string[];
  keywordsMissing: string[];
  bulletRewrites: {
    id: string;
    section: string;
    original: string;
    rewritten: string;
    rationale: string;
  }[];
  targetRole?: string;
  createdAt: Date;
}

function serializeAnalysis(analysis: {
  _id: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  versionId: mongoose.Types.ObjectId;
  atsScore: number;
  summary: string;
  model: string;
  scoreBreakdown: SerializedAnalysis["scoreBreakdown"];
  issues: SerializedAnalysis["issues"];
  strengths: string[];
  keywordsPresent: string[];
  keywordsMissing: string[];
  bulletRewrites: SerializedAnalysis["bulletRewrites"];
  targetRole?: string;
  createdAt: Date;
}): SerializedAnalysis {
  return {
    id: analysis._id.toString(),
    resumeId: analysis.resumeId.toString(),
    versionId: analysis.versionId.toString(),
    atsScore: analysis.atsScore,
    summary: analysis.summary,
    model: analysis.model,
    scoreBreakdown: analysis.scoreBreakdown,
    issues: analysis.issues,
    strengths: analysis.strengths,
    keywordsPresent: analysis.keywordsPresent,
    keywordsMissing: analysis.keywordsMissing,
    bulletRewrites: analysis.bulletRewrites,
    ...(analysis.targetRole ? { targetRole: analysis.targetRole } : {}),
    createdAt: analysis.createdAt,
  };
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

function normalizeForComparison(text: string): string {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

function filterBulletRewrites(
  rewrites: SerializedAnalysis["bulletRewrites"]
): SerializedAnalysis["bulletRewrites"] {
  return rewrites.filter((item) => {
    const original = item.original.trim();
    const rewritten = item.rewritten.trim();
    if (!rewritten) return false;

    const addedBrackets =
      (/[[\]]/.test(rewritten) && !/[[\]]/.test(original)) ||
      /\[[^\]]*\b(add|insert|metric|verified|placeholder)\b[^\]]*\]/i.test(
        rewritten
      );
    if (addedBrackets) return false;

    if (
      normalizeForComparison(original) === normalizeForComparison(rewritten)
    ) {
      return false;
    }

    return true;
  });
}

export async function analyzeResumeVersion(
  userId: string,
  resumeId: string,
  input: AnalyzeResumeInput
): Promise<SerializedAnalysis> {
  const resume = await findOwnedResume(userId, resumeId);
  const versionId =
    input.versionId ||
    (resume.currentVersionId ? resume.currentVersionId.toString() : "");

  if (!versionId) {
    throw ApiError.badRequest("This resume does not have a version to analyze.");
  }

  const version = await findOwnedVersion(userId, resume._id, versionId);
  const resumeText = version.content.trim();

  if (resumeText.length < 30) {
    throw ApiError.badRequest(
      "This resume has no readable text to analyze. Please upload a text-based PDF or DOCX."
    );
  }

  const targetRole = input.targetRole?.trim() || undefined;
  const response = await generateJson(
    getResumeAnalysisPrompt({ resumeText, targetRole })
  );
  const parsed = resumeAnalysisOutputSchema.safeParse(response);

  if (!parsed.success) {
    console.error(
      "[Analysis] Gemini response failed schema validation",
      parsed.error.issues.map(({ path, message }) => ({
        path: path.join("."),
        message,
      }))
    );
    throw new ApiError(
      502,
      "The AI returned an invalid analysis. Please try again."
    );
  }

  const filteredRewrites = filterBulletRewrites(parsed.data.bulletRewrites);
  const previousAnalysis = await ResumeAnalysis.findOne({
    userId,
    resumeId: resume._id,
  })
    .sort({ createdAt: -1 })
    .select("atsScore")
    .lean();

  const analysis = await ResumeAnalysis.create({
    userId,
    resumeId: resume._id,
    versionId: version._id,
    ...parsed.data,
    bulletRewrites: filteredRewrites,
    model: env.geminiModel,
    ...(targetRole ? { targetRole } : {}),
  });

  let updatedResume;
  try {
    updatedResume = await Resume.findOneAndUpdate(
      { _id: resume._id, userId },
      { $set: { score: parsed.data.atsScore, status: "ready" } },
      { returnDocument: "after" }
    );
  } catch (error) {
    await ResumeAnalysis.deleteOne({ _id: analysis._id });
    throw error;
  }

  if (!updatedResume) {
    await ResumeAnalysis.deleteOne({ _id: analysis._id });
    throw ApiError.notFound("Resume not found");
  }

  const previousScore = previousAnalysis ? previousAnalysis.atsScore : null;
  const scoreDelta =
    previousScore != null ? parsed.data.atsScore - previousScore : null;
  const analysisLabel =
    scoreDelta != null
      ? `${scoreDelta >= 0 ? "+" : ""}${scoreDelta} pts`
      : `ATS ${parsed.data.atsScore}/100`;

  await log(userId, {
    type: "analyze",
    title: `Analysis complete on ${version.label}`,
    subtitle: `${resume.title} · ATS score ${parsed.data.atsScore}/100`,
    label: analysisLabel,
    resumeId: resume._id.toString(),
    metadata: {
      analysisId: analysis._id.toString(),
      versionId: version._id.toString(),
      atsScore: parsed.data.atsScore,
      delta: scoreDelta,
    },
  });

  return serializeAnalysis(analysis);
}

export async function getAnalysisForVersion(
  userId: string,
  resumeId: string,
  versionId: string
): Promise<SerializedAnalysis> {
  const resume = await findOwnedResume(userId, resumeId);
  const version = await findOwnedVersion(userId, resume._id, versionId);
  const analysis = await ResumeAnalysis.findOne({
    userId,
    resumeId: resume._id,
    versionId: version._id,
  })
    .sort({ createdAt: -1 })
    .lean();

  if (!analysis) {
    throw ApiError.notFound("No analysis found for this resume version");
  }

  return serializeAnalysis(analysis);
}

export async function listResumeAnalyses(
  userId: string,
  resumeId: string
): Promise<SerializedAnalysis[]> {
  const resume = await findOwnedResume(userId, resumeId);
  const analyses = await ResumeAnalysis.find({
    userId,
    resumeId: resume._id,
  })
    .sort({ createdAt: -1 })
    .lean();

  return analyses.map(serializeAnalysis);
}
