import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";

import { analyticsApi } from "../services/analytics";
import type {
  HistoryData,
  InsightsData,
  VersionItem,
} from "../services/analytics";

// Fetch the insight cards for the insights page
export function useInsights(): UseQueryResult<InsightsData> {
  return useQuery({
    queryKey: ["analytics", "insights"],
    queryFn: (): Promise<InsightsData> => analyticsApi.insights(),
  });
}

// Fetch every resume version for the versions page
export function useAllVersions(): UseQueryResult<VersionItem[]> {
  return useQuery({
    queryKey: ["analytics", "versions"],
    queryFn: (): Promise<VersionItem[]> => analyticsApi.versions(),
  });
}

// Fetch the activity history for the history page
export function useHistory(): UseQueryResult<HistoryData> {
  return useQuery({
    queryKey: ["analytics", "history"],
    queryFn: (): Promise<HistoryData> => analyticsApi.history(),
  });
}