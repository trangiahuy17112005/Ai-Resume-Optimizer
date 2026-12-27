import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  UseMutationResult,
  UseQueryResult,
} from "@tanstack/react-query";

import { useToast } from "../context/UIContext";
import { adminApi } from "../services/admin";
import type {
  AdminLogsQuery,
  AdminLogsResponse,
  AdminStats,
  AdminStatsResponse,
  AdminUsersQuery,
  AdminUsersResponse,
  UpdateAdminUserPayload,
  UpdateAdminUserResponse,
} from "../services/admin";

export interface UpdateAdminUserVariables {
  id: string;
  payload: UpdateAdminUserPayload;
}

export const adminKeys = {
  all: ["admin"],
  stats: (): string[] => ["admin", "stats"],
  users: (query: AdminUsersQuery): unknown[] => [
    "admin",
    "users",
    query.page,
    query.limit,
    query.search,
  ],
  logs: (query: AdminLogsQuery): unknown[] => [
    "admin",
    "logs",
    query.page,
    query.limit,
    query.userId,
    query.type,
    query.from,
    query.to,
  ],
};

// Fetch system-wide admin overview totals and recent activity.
export function useAdminStats(): UseQueryResult<AdminStats> {
  return useQuery({
    queryKey: adminKeys.stats(),
    queryFn: (): Promise<AdminStats> =>
      adminApi.stats().then((data: AdminStatsResponse) => data.stats),
  });
}

// Fetch a page of users with optional search.
export function useAdminUsers(
  query: AdminUsersQuery
): UseQueryResult<AdminUsersResponse> {
  return useQuery({
    queryKey: adminKeys.users(query),
    queryFn: (): Promise<AdminUsersResponse> => adminApi.listUsers(query),
    placeholderData: keepPreviousData,
  });
}

// Fetch a page of system-wide activity logs with filters.
export function useAdminLogs(
  query: AdminLogsQuery
): UseQueryResult<AdminLogsResponse> {
  return useQuery({
    queryKey: adminKeys.logs(query),
    queryFn: (): Promise<AdminLogsResponse> => adminApi.listLogs(query),
    placeholderData: keepPreviousData,
  });
}

// Update a user's role or lock state from the admin dashboard.
export function useUpdateAdminUser(): UseMutationResult<
  UpdateAdminUserResponse,
  Error,
  UpdateAdminUserVariables
> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (
      variables: UpdateAdminUserVariables
    ): Promise<UpdateAdminUserResponse> =>
      adminApi.updateUser(variables.id, variables.payload),
    onSuccess: (data: UpdateAdminUserResponse): void => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: adminKeys.stats() });
      const status = data.user.isActive ? "Active" : "Locked";
      toast.success(
        "User updated",
        `${data.user.email} · ${data.user.role} · ${status}`
      );
    },
    onError: (error: Error): void => {
      toast.error("Couldn't update user", error.message);
    },
  });
}
