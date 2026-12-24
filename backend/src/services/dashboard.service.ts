import mongoose from "mongoose";

import { ActivityLog } from "../models/ActivityLog";
import { Resume } from "../models/Resume";
import { ResumeAnalysis } from "../models/ResumeAnalysis";
import { ResumeVersion } from "../models/ResumeVersion";
import { listVersions } from "./version.service";
import type { SerializedVersionItem } from "./version.service";

export interface SparkPoint {
  v: number;
}

export interface ScoreItem {
  label: string;
  score: number;
  v: number;
}

export interface ActivityItem {
  id: string;
  type: "analyze" | "rewrite" | "upload" | "export";
  title: string;
  subtitle: string;
  label: string;
  at: Date;
  resumeId?: string;
}

export interface ProfileStat {
  label: string;
  value: number;
}

export interface KpiData {
  spark1: SparkPoint[];
  spark2: SparkPoint[];
  spark3: SparkPoint[];
  spark4: SparkPoint[];
}

export interface DashboardData {
  kpi: KpiData;
  scoreSeries: ScoreItem[];
  versions: SerializedVersionItem[];
  activity: ActivityItem[];
  profileStats: ProfileStat[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
const SERIES_DAYS = 7;
const RECENT_VERSION_LIMIT = 5;
const RECENT_ACTIVITY_LIMIT = 8;

// Return the UTC midnight boundaries for the last seven days, oldest first.
function buildDayBoundaries(now: Date): Date[] {
  const todayStart = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const days: Date[] = [];

  for (let offset = SERIES_DAYS - 1; offset >= 0; offset -= 1) {
    days.push(new Date(todayStart - offset * DAY_MS));
  }

  return days;
}

// Count cumulative events up to the end of each day.
function cumulativeSeries(dates: Date[], days: Date[]): SparkPoint[] {
  const timestamps = dates.map((date): number => date.getTime());

  return days.map((dayStart): SparkPoint => {
    const dayEnd = dayStart.getTime() + DAY_MS - 1;
    const count = timestamps.filter(
      (timestamp): boolean => timestamp <= dayEnd
    ).length;

    return { v: count };
  });
}

// Track the cumulative average ATS score up to the end of each day.
function averageScoreSeries(
  analyses: { atsScore: number; createdAt: Date }[],
  days: Date[]
): SparkPoint[] {
  return days.map((dayStart): SparkPoint => {
    const dayEnd = dayStart.getTime() + DAY_MS - 1;
    const included = analyses.filter(
      (analysis): boolean => analysis.createdAt.getTime() <= dayEnd
    );

    if (included.length === 0) {
      return { v: 0 };
    }

    const total = included.reduce(
      (sum, analysis): number => sum + analysis.atsScore,
      0
    );

    return { v: Math.round(total / included.length) };
  });
}

// Build the score progression for the most recently analyzed resume.
async function buildScoreSeries(
  userId: string,
  resumeIds: mongoose.Types.ObjectId[]
): Promise<ScoreItem[]> {
  if (resumeIds.length === 0) {
    return [];
  }

  const latestAnalysis = await ResumeAnalysis.findOne({
    userId,
    resumeId: { $in: resumeIds },
  })
    .sort({ createdAt: -1, _id: -1 })
    .select("resumeId")
    .lean();

  if (!latestAnalysis) {
    return [];
  }

  const versions = await ResumeVersion.find({
    userId,
    resumeId: latestAnalysis.resumeId,
  })
    .sort({ createdAt: 1, _id: 1 })
    .select("_id label")
    .lean();

  if (versions.length === 0) {
    return [];
  }

  const analyses = await ResumeAnalysis.find({
    userId,
    resumeId: latestAnalysis.resumeId,
    versionId: { $in: versions.map((version) => version._id) },
  })
    .sort({ createdAt: 1, _id: 1 })
    .select("versionId atsScore")
    .lean();

  const scoreMap = new Map<string, number>();
  for (const analysis of analyses) {
    scoreMap.set(analysis.versionId.toString(), analysis.atsScore);
  }

  const series: ScoreItem[] = [];
  for (const version of versions) {
    const score = scoreMap.get(version._id.toString());
    if (score === undefined) {
      continue;
    }

    series.push({ label: version.label, score, v: score });
  }

  return series;
}

// Serialize one activity log entry for the dashboard feed.
function serializeActivity(entry: {
  _id: mongoose.Types.ObjectId;
  type: "analyze" | "rewrite" | "upload" | "export";
  title: string;
  subtitle: string;
  label: string;
  resumeId?: mongoose.Types.ObjectId | null;
  createdAt: Date;
}): ActivityItem {
  return {
    id: entry._id.toString(),
    type: entry.type,
    title: entry.title,
    subtitle: entry.subtitle,
    label: entry.label,
    at: entry.createdAt,
    ...(entry.resumeId ? { resumeId: entry.resumeId.toString() } : {}),
  };
}

// Aggregate dashboard overview data from the user's stored records.
export async function getDashboard(userId: string): Promise<DashboardData> {
  const days = buildDayBoundaries(new Date());

  const [
    resumes,
    analyses,
    rewrites,
    exportsCount,
    recentVersions,
    recentActivity,
  ] = await Promise.all([
    Resume.find({ userId }).select("_id createdAt").lean(),
    ResumeAnalysis.find({ userId })
      .sort({ createdAt: -1, _id: -1 })
      .select("resumeId atsScore createdAt")
      .lean(),
    ResumeVersion.find({ userId, sourceType: "rewrite" })
      .select("createdAt")
      .lean(),
    ActivityLog.countDocuments({ userId, type: "export" }),
    listVersions(userId),
    ActivityLog.find({ userId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(RECENT_ACTIVITY_LIMIT)
      .select("type title subtitle label resumeId createdAt")
      .lean(),
  ]);

  const resumeIds = resumes.map((resume) => resume._id);
  const ownedResumeIdSet = new Set(
    resumes.map((resume): string => resume._id.toString())
  );
  const ownedAnalyses = analyses.filter((analysis): boolean =>
    ownedResumeIdSet.has(analysis.resumeId.toString())
  );

  const kpi: KpiData = {
    spark1: cumulativeSeries(
      resumes.map((resume) => resume.createdAt),
      days
    ),
    spark2: cumulativeSeries(
      ownedAnalyses.map((analysis) => analysis.createdAt),
      days
    ),
    spark3: cumulativeSeries(
      rewrites.map((version) => version.createdAt),
      days
    ),
    spark4: averageScoreSeries(ownedAnalyses, days),
  };

  const scoreSeries = await buildScoreSeries(userId, resumeIds);
  const versions = recentVersions
    .slice(0, RECENT_VERSION_LIMIT)
    .reverse();

  return {
    kpi,
    scoreSeries,
    versions,
    activity: recentActivity.map(serializeActivity),
    profileStats: [
      { label: "Resumes", value: resumes.length },
      { label: "Rewrites", value: rewrites.length },
      { label: "Exports", value: exportsCount },
    ],
  };
}
