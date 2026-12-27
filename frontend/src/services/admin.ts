// Admin dashboard API: system stats, user management, and activity logs.

import { apiClient } from "./client";
import type { AuthProvider } from "../types/auth";

export type AdminRole = "user" | "admin";

export type AdminActivityType =
  | "upload"
  | "analyze"
  | "rewrite"
  | "export"
  | "match"
  | "cover_letter"
  | "interview";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  authProviders: AuthProvider[];
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserCounts {
  total: number;
  active: number;
  locked: number;
  admins: number;
}

export interface AdminActivityLog {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  type: AdminActivityType;
  title: string;
  subtitle: string;
  label: string;
  resumeId?: string;
  metadata?: unknown;
  createdAt: string;
}

export interface AdminStats {
  users: AdminUserCounts;
  resumes: number;
  analyses: number;
  coverLetters: number;
  interviews: number;
  jobMatches: number;
  activityTotal: number;
  recentActivity: AdminActivityLog[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminStatsResponse {
  stats: AdminStats;
}

export interface AdminUsersResponse {
  users: AdminUser[];
  pagination: Pagination;
}

export interface AdminLogsResponse {
  logs: AdminActivityLog[];
  pagination: Pagination;
}

export interface UpdateAdminUserResponse {
  user: AdminUser;
}

export interface AdminUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface AdminLogsQuery {
  page?: number;
  limit?: number;
  userId?: string;
  type?: AdminActivityType;
  from?: string;
  to?: string;
}

export interface UpdateAdminUserPayload {
  role?: AdminRole;
  isActive?: boolean;
}

export interface AdminLogFilters {
  userId: string;
  type: AdminActivityType | "all";
  from: string;
  to: string;
}

export const adminApi = {
  stats: (): Promise<AdminStatsResponse> =>
    apiClient.get<AdminStatsResponse>("/admin/stats").then((r) => r.data),

  listUsers: (query: AdminUsersQuery): Promise<AdminUsersResponse> => {
    const params: AdminUsersQuery = {
      page: query.page,
      limit: query.limit,
    };

    if (query.search) {
      params.search = query.search;
    }

    return apiClient
      .get<AdminUsersResponse>("/admin/users", { params })
      .then((r) => r.data);
  },

  updateUser: (
    id: string,
    payload: UpdateAdminUserPayload
  ): Promise<UpdateAdminUserResponse> =>
    apiClient
      .patch<UpdateAdminUserResponse>(`/admin/users/${id}`, payload)
      .then((r) => r.data),

  listLogs: (query: AdminLogsQuery): Promise<AdminLogsResponse> => {
    const params: AdminLogsQuery = {
      page: query.page,
      limit: query.limit,
    };

    if (query.userId) {
      params.userId = query.userId;
    }

    if (query.type) {
      params.type = query.type;
    }

    if (query.from) {
      params.from = query.from;
    }

    if (query.to) {
      params.to = query.to;
    }

    return apiClient
      .get<AdminLogsResponse>("/admin/logs", { params })
      .then((r) => r.data);
  },
};
