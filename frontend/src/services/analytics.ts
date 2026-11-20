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
  // insights: () => apiClient.get<Insight[]>("/insights").then((r) => r.data),
  insights: async (): Promise<Insight[]> => {
    await mockDelay();
    return mockInsights;
  },

  // versions: () => apiClient.get<VersionItem[]>("/versions").then((r) => r.data),
  versions: async (): Promise<VersionItem[]> => {
    await mockDelay();
    return mockAllVersions;
  },

  // history: () => apiClient.get<ActivityItem[]>("/history").then((r) => r.data),
  history: async (): Promise<ActivityItem[]> => {
    await mockDelay();
    return mockHistory;
  },
};
