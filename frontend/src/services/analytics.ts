// ANALYTICS API — backed by mocks while the backend is offline.
// TO ENABLE THE REAL BACKEND:
//   1. Uncomment each `apiClient.get(...)` line below.
//   2. Delete the mock implementation block underneath.
//   3. Delete the import from "../lib/mock".

// import { apiClient } from "./client";

import {
  mockAllVersions,
  mockDelay,
  mockHistory,
  mockInsights,
} from "../lib/mock";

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

export interface HistoryTotals {
  all: number;
  upload: number;
  analyze: number;
  rewrite: number;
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

export interface Insight {
  id: string;
  title: string;
  description: string;
  score: number;
  severity: "low" | "medium" | "high";
  createdAt: Date;
}

export const analyticsApi = {
  // insights: () => apiClient.get<InsightsData>("/insights").then((r) => r.data),
  insights: async (): Promise<InsightsData> => {
    await mockDelay();
    return mockInsights;
  },

  // versions: () => apiClient.get<VersionItem[]>("/versions").then((r) => r.data),
  versions: async (): Promise<VersionItem[]> => {
    await mockDelay();
    return mockAllVersions;
  },

  // history: () => apiClient.get<HistoryData>("/history").then((r) => r.data),
  history: async (): Promise<HistoryData> => {
    await mockDelay();
    return mockHistory;
  },
};
