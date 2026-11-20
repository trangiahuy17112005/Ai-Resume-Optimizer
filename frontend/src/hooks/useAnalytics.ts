import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";

import { analyticsApi } from "../services/analytics";
import type {
  ActivityItem,
  Insight,
  VersionItem,
} from "../services/analytics";

// Fetch the insight cards for the insights page
export function useInsights(): UseQueryResult<Insight[]> {
  return useQuery({
    queryKey: ["analytics", "insights"],
    queryFn: (): Promise<Insight[]> => analyticsApi.insights(),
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
export function useHistory(): UseQueryResult<ActivityItem[]> {
  return useQuery({
    queryKey: ["analytics", "history"],
    queryFn: (): Promise<ActivityItem[]> => analyticsApi.history(),
  });
}