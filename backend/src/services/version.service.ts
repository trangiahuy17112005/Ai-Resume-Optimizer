import { diffLines, diffWords } from "diff";
import mongoose from "mongoose";

import { Resume } from "../models/Resume";
import { ResumeAnalysis } from "../models/ResumeAnalysis";
import { ResumeVersion } from "../models/ResumeVersion";
import ApiError from "../utils/ApiError";
import type { DiffQuery } from "../validators/version";

export type DiffMode = "words" | "lines";
export type DiffChangeType = "added" | "removed" | "unchanged";

export interface SerializedVersionItem {
  id: string;
  label: string;
  title: string;
  score: number;
  delta: number;
  resumeId: string;
  resumeTitle: string;
  sourceType: string;
  createdAt: Date;
}

export interface DiffChange {
  type: DiffChangeType;
  value: string;
}

export interface SerializedDiff {
  resumeId: string;
  from: string;
  to: string;
  mode: DiffMode;
  changes: DiffChange[];
}

function isValidObjectId(id: string): boolean {
  return mongoose.isValidObjectId(id);
}

// Build the cross-resume version list with latest scores and per-resume deltas.
export async function listVersions(
  userId: string
): Promise<SerializedVersionItem[]> {
  const versions = await ResumeVersion.find({ userId })
    .sort({ createdAt: 1, _id: 1 })
    .lean();

  if (versions.length === 0) {
    return [];
  }

  const resumeIds = Array.from(
    new Set(versions.map((version) => version.resumeId.toString()))
  );
  const versionIds = versions.map((version) => version._id);

  const [resumes, analyses] = await Promise.all([
    Resume.find({ _id: { $in: resumeIds }, userId })
      .select("_id title")
      .lean(),
    ResumeAnalysis.find({
      userId,
      resumeId: { $in: resumeIds },
      versionId: { $in: versionIds },
    })
      .sort({ createdAt: 1, _id: 1 })
      .select("versionId atsScore")
      .lean(),
  ]);

  const resumeTitleMap = new Map<string, string>();
  for (const resume of resumes) {
    resumeTitleMap.set(resume._id.toString(), resume.title);
  }

  const scoreMap = new Map<string, number>();
  for (const analysis of analyses) {
    scoreMap.set(analysis.versionId.toString(), analysis.atsScore);
  }

  const previousScoreMap = new Map<string, number>();
  const items: SerializedVersionItem[] = [];

  for (const version of versions) {
    const resumeId = version.resumeId.toString();
    const resumeTitle = resumeTitleMap.get(resumeId);

    if (resumeTitle === undefined) {
      continue;
    }

    const score = scoreMap.get(version._id.toString()) || 0;
    const previousScore = previousScoreMap.get(resumeId);
    const delta = previousScore !== undefined ? score - previousScore : 0;
    previousScoreMap.set(resumeId, score);

    items.push({
      id: version._id.toString(),
      label: version.label,
      title: version.title,
      score,
      delta,
      resumeId,
      resumeTitle,
      sourceType: version.sourceType,
      createdAt: version.createdAt,
    });
  }

  return items.sort(
    (left, right) => right.createdAt.getTime() - left.createdAt.getTime()
  );
}

// Diff two owned versions of the same resume using word or line granularity.
export async function diffResumeVersions(
  userId: string,
  resumeId: string,
  query: DiffQuery
): Promise<SerializedDiff> {
  if (!isValidObjectId(resumeId)) {
    throw ApiError.notFound("Resume not found");
  }

  const resume = await Resume.findOne({ _id: resumeId, userId })
    .select("_id")
    .lean();

  if (!resume) {
    throw ApiError.notFound("Resume not found");
  }

  const versionIds = [query.from, query.to];
  const versions = await ResumeVersion.find({
    _id: { $in: versionIds },
    resumeId: resume._id,
    userId,
  }).lean();

  const fromVersion = versions.find(
    (version) => version._id.toString() === query.from
  );
  const toVersion = versions.find(
    (version) => version._id.toString() === query.to
  );

  if (!fromVersion || !toVersion) {
    throw ApiError.notFound("Resume version not found");
  }

  if (query.from === query.to) {
    throw ApiError.badRequest("Choose two different versions to compare");
  }

  const parts =
    query.mode === "lines"
      ? diffLines(fromVersion.content, toVersion.content)
      : diffWords(fromVersion.content, toVersion.content);
  const changes = parts.map((part): DiffChange => {
    if (part.added) {
      return { type: "added", value: part.value };
    }

    if (part.removed) {
      return { type: "removed", value: part.value };
    }

    return { type: "unchanged", value: part.value };
  });

  return {
    resumeId: resume._id.toString(),
    from: query.from,
    to: query.to,
    mode: query.mode,
    changes,
  };
}
