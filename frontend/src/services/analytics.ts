// Analytics API backed by the real backend.

import { apiClient } from "./client";

export interface SparkPoint {
  v: number;
}

export interface ScoreItem {
  label: string;
  score: number;
  v: number;
}

export interface KpiData {
  spark1: SparkPoint[];
  spark2: SparkPoint[];
  spark3: SparkPoint[];
  spark4: SparkPoint[];
}

export interface VersionItem {
  id: string;
  label: string;
  title: string;
  score: number;
  delta: number;
  resumeId: string;
  resumeTitle: string;
  sourceType: "upload" | "rewrite";
  createdAt: Date;
}

export interface ActivityItem {
  id: string;
  type:
    | "analyze"
    | "rewrite"
    | "upload"
    | "export"
    | "match"
    | "cover_letter"
    | "interview";
  title: string;
  subtitle: string;
  label: string;
  at: Date;
  resumeId?: string;
}

export interface HistoryTotals {
  all: number;
  upload: number;
  analyze: number;
  rewrite: number;
  export: number;
  match: number;
  cover_letter: number;
  interview: number;
}

export interface HistoryData {
  events: ActivityItem[];
  totals: HistoryTotals;
}

export interface ScoreTrendPoint {
  at: Date;
  score: number;
  resumeTitle: string;
}

export interface BestScore {
  value: number;
  resumeTitle: string;
}

export interface KeywordCount {
  keyword: string;
  count: number;
}

export interface IssueFrequency {
  title: string;
  severity: "low" | "medium" | "high";
  count: number;
}

export interface ResumeInsightRow {
  resumeId: string;
  title: string;
  latestScore: number;
  bestScore: number;
  improvement: number;
  analysesCount: number;
}

export interface InsightsData {
  empty: boolean;
  averageScore: number;
  bestScore: BestScore;
  totalAnalyses: number;
  scoreTrend: ScoreTrendPoint[];
  topIssues: IssueFrequency[];
  topMissingKeywords: KeywordCount[];
  topPresentKeywords: KeywordCount[];
  resumePerformance: ResumeInsightRow[];
}

export interface ProfileStat {
  label: string;
  value: number;
}

export const analyticsApi = {
  insights: (): Promise<InsightsData> =>
    apiClient.get<InsightsData>("/insights").then((r) => r.data),

  versions: (): Promise<VersionItem[]> =>
    apiClient.get<VersionItem[]>("/versions").then((r) => r.data),

  history: (): Promise<HistoryData> =>
    apiClient.get<HistoryData>("/history").then((r) => r.data),
};
