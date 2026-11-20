// DASHBOARD API — backed by mocks while the backend is offline.
// TO ENABLE THE REAL BACKEND:
//   1. Uncomment the `apiClient.get(...)` line below.
//   2. Delete the mock implementation block underneath.
//   3. Delete the import from "../lib/mock".

// import { apiClient } from "./client";

import { mockDashboard, mockDelay } from "../lib/mock";
import type {
  ActivityItem,
  KpiData,
  ProfileStat,
  ScoreItem,
  VersionItem,
} from "./analytics";

export interface DashboardData {
  kpi: KpiData;
  scoreSeries: ScoreItem[];
  versions: VersionItem[];
  activity: ActivityItem[];
  profileStats: ProfileStat[];
}

export const dashboardApi = {
  // get: () => apiClient.get<DashboardData>("/dashboard").then((r) => r.data),
  get: async (): Promise<DashboardData> => {
    await mockDelay();
    return mockDashboard;
  },
};
