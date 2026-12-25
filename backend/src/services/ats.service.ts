import mongoose from "mongoose";

import { JobMatch } from "../models/JobMatch";
import { Resume } from "../models/Resume";
import { ResumeVersion } from "../models/ResumeVersion";
import { getJobMatchPrompt } from "../prompts/jobMatch.prompt";
import ApiError from "../utils/ApiError";
import { log } from "./activity.service";
import { generateJson } from "./ai.client";
import { isValidObjectId, jobMatchOutputSchema } from "../validators/ats";
import type { CreateJobMatchInput } from "../validators/ats";

export interface SerializedJobMatch {
  id: string;
  resumeId: string;
  versionId: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  matchScore: number;
  matchingKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  createdAt: Date;
}

function serializeJobMatch(match: {
  _id: mongoose.Types.ObjectId;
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
}): SerializedJobMatch {
  return {
    id: match._id.toString(),
    resumeId: match.resumeId.toString(),
    versionId: match.versionId.toString(),
    jobTitle: match.jobTitle,
    companyName: match.companyName,
    jobDescription: match.jobDescription,
    matchScore: match.matchScore,
    matchingKeywords: match.matchingKeywords,
    missingKeywords: match.missingKeywords,
    suggestions: match.suggestions,
    createdAt: match.createdAt,
  };
}

function dedupeKeywords(values: string[], limit: number): string[] {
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

// Match one owned resume version against one job description and save the result.
export async function matchResumeToJob(
  userId: string,
  input: CreateJobMatchInput
): Promise<SerializedJobMatch> {
  const resume = await findOwnedResume(userId, input.resumeId);
  const versionId =
    input.versionId ||
    (resume.currentVersionId ? resume.currentVersionId.toString() : "");

  if (!versionId) {
    throw ApiError.badRequest("This resume does not have a version to match.");
  }

  const version = await findOwnedVersion(userId, resume._id, versionId);
  const resumeText = version.content.trim();

  if (resumeText.length < 30) {
    throw ApiError.badRequest(
      "This resume has no readable text to match. Please upload a text-based PDF or DOCX."
    );
  }

  const jobTitle = input.jobTitle?.trim() || "Untitled role";
  const companyName = input.companyName?.trim() || "";
  const response = await generateJson(
    getJobMatchPrompt({
      resumeText,
      jobTitle,
      companyName,
      jobDescription: input.jobDescription,
    })
  );
  const parsed = jobMatchOutputSchema.safeParse(response);

  if (!parsed.success) {
    console.error(
      "[JobMatch] Gemini response failed schema validation",
      parsed.error.issues.map(({ path, message }) => ({
        path: path.join("."),
        message,
      }))
    );
    throw new ApiError(
      502,
      "The AI returned an invalid job match. Please try again."
    );
  }

  const match = await JobMatch.create({
    userId,
    resumeId: resume._id,
    versionId: version._id,
    jobTitle,
    companyName,
    jobDescription: input.jobDescription,
    matchScore: parsed.data.matchScore,
    matchingKeywords: dedupeKeywords(parsed.data.matchingKeywords, 12),
    missingKeywords: dedupeKeywords(parsed.data.missingKeywords, 12),
    suggestions: dedupeKeywords(parsed.data.suggestions, 8),
  });

  const companyPrefix = companyName.length > 0 ? `${companyName} · ` : "";
  await log(userId, {
    type: "match",
    title: `Matched resume to ${jobTitle}`,
    subtitle: `${companyPrefix}${parsed.data.matchScore}% match · ${version.label}`,
    label: `${parsed.data.matchScore}%`,
    resumeId: resume._id.toString(),
    metadata: {
      jobMatchId: match._id.toString(),
      versionId: version._id.toString(),
      matchScore: parsed.data.matchScore,
    },
  });

  return serializeJobMatch(match);
}

// List the current user's saved job matches, optionally filtered by resume.
export async function listJobMatches(
  userId: string,
  resumeId?: string
): Promise<SerializedJobMatch[]> {
  if (resumeId) {
    await findOwnedResume(userId, resumeId);
  }

  const matches = await JobMatch.find({
    userId,
    ...(resumeId ? { resumeId } : {}),
  })
    .sort({ createdAt: -1 })
    .lean();

  return matches.map(serializeJobMatch);
}

// Delete one owned job match.
export async function deleteJobMatch(
  userId: string,
  matchId: string
): Promise<void> {
  if (!isValidObjectId(matchId)) {
    throw ApiError.notFound("Job match not found");
  }

  const deleted = await JobMatch.findOneAndDelete({
    _id: matchId,
    userId,
  }).lean();

  if (!deleted) {
    throw ApiError.notFound("Job match not found");
  }
}
