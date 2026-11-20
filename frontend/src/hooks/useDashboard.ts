import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";

import { dashboardApi } from "../services/dashboard";
import type { DashboardData } from "../services/dashboard";

export const dashboardKey = ["dashboard"];

// Fetch the dashboard data for the dashboard page
export function useDashboard(): UseQueryResult<DashboardData> {
  return useQuery({
    queryKey: dashboardKey,
    queryFn: (): Promise<DashboardData> => dashboardApi.get(),
  });
}