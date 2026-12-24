import { apiClient } from "./client";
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
  get: (): Promise<DashboardData> =>
    apiClient.get<DashboardData>("/dashboard").then((r) => r.data),
};
