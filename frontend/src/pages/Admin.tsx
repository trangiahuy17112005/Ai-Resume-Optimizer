import { useState } from "react";
import type { ReactElement } from "react";
import { Activity, BarChart3, ShieldCheck, Users } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/Tabs";
import { Badge } from "../components/ui/Badge";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { AdminLogsPanel } from "../components/admin/AdminLogsPanel";
import { AdminRecentActivity } from "../components/admin/AdminRecentActivity";
import { AdminStatsCards } from "../components/admin/AdminStatsCards";
import { AdminUsersTable } from "../components/admin/AdminUsersTable";
import { useAuth } from "../context/AuthContext";
import {
  useAdminLogs,
  useAdminStats,
  useAdminUsers,
  useUpdateAdminUser,
} from "../hooks/useAdmin";
import type {
  AdminLogFilters,
  AdminLogsQuery,
  AdminUser,
  UpdateAdminUserPayload,
} from "../services/admin";

type AdminTab = "overview" | "users" | "logs";

const USERS_PAGE_SIZE = 10;
const LOGS_PAGE_SIZE = 15;

function toStartOfDayIso(value: string): string | undefined {
  if (!value) return undefined;
  return new Date(`${value}T00:00:00`).toISOString();
}

function toEndOfDayIso(value: string): string | undefined {
  if (!value) return undefined;
  return new Date(`${value}T23:59:59.999`).toISOString();
}

export default function Admin(): ReactElement {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [userPage, setUserPage] = useState<number>(1);
  const [userSearch, setUserSearch] = useState<string>("");
  const [logPage, setLogPage] = useState<number>(1);
  const [logFilters, setLogFilters] = useState<AdminLogFilters>({
    userId: "",
    type: "all",
    from: "",
    to: "",
  });
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const statsQuery = useAdminStats();
  const usersQuery = useAdminUsers({
    page: userPage,
    limit: USERS_PAGE_SIZE,
    search: userSearch,
  });
  const filterUsersQuery = useAdminUsers({ page: 1, limit: 100, search: "" });

  const logQuery: AdminLogsQuery = {
    page: logPage,
    limit: LOGS_PAGE_SIZE,
  };

  if (logFilters.userId.length > 0) {
    logQuery.userId = logFilters.userId;
  }

  if (logFilters.type !== "all") {
    logQuery.type = logFilters.type;
  }

  const fromIso = toStartOfDayIso(logFilters.from);
  if (fromIso) {
    logQuery.from = fromIso;
  }

  const toIso = toEndOfDayIso(logFilters.to);
  if (toIso) {
    logQuery.to = toIso;
  }

  const logsQuery = useAdminLogs(logQuery);
  const updateUserMutation = useUpdateAdminUser();

  const currentUserId = user ? user.id : null;
  const filterUsers: AdminUser[] = filterUsersQuery.data
    ? filterUsersQuery.data.users
    : [];

  function handleTabChange(value: string): void {
    if (value === "overview" || value === "users" || value === "logs") {
      setActiveTab(value);
    }
  }

  function handleSearchChange(search: string): void {
    setUserSearch(search);
    setUserPage(1);
  }

  function handleLogFiltersChange(next: AdminLogFilters): void {
    setLogFilters(next);
    setLogPage(1);
  }

  function handleUpdateUser(id: string, payload: UpdateAdminUserPayload): void {
    setUpdatingUserId(id);
    updateUserMutation.mutate(
      { id, payload },
      {
        onSettled: (): void => {
          setUpdatingUserId(null);
        },
      }
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin"
        description="System overview, user management, and activity logs."
        actions={
          <Badge tone="accent">
            <ShieldCheck size={13} />
            Admin only
          </Badge>
        }
      />

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="logs">Activity logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5">
          {statsQuery.isLoading ? (
            <OverviewSkeleton />
          ) : statsQuery.error ? (
            <EmptyState
              icon={BarChart3}
              title="Couldn't load admin stats"
              description={statsQuery.error.message}
            />
          ) : statsQuery.data ? (
            <div className="space-y-5">
              <AdminStatsCards stats={statsQuery.data} />
              <AdminRecentActivity items={statsQuery.data.recentActivity} />
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="users" className="mt-5">
          {usersQuery.isLoading ? (
            <UsersSkeleton />
          ) : usersQuery.error ? (
            <EmptyState
              icon={Users}
              title="Couldn't load users"
              description={usersQuery.error.message}
            />
          ) : usersQuery.data ? (
            <AdminUsersTable
              users={usersQuery.data.users}
              pagination={usersQuery.data.pagination}
              loading={usersQuery.isFetching}
              search={userSearch}
              currentUserId={currentUserId}
              updatingUserId={updatingUserId}
              onSearchChange={handleSearchChange}
              onPageChange={setUserPage}
              onUpdateUser={handleUpdateUser}
            />
          ) : null}
        </TabsContent>

        <TabsContent value="logs" className="mt-5">
          {logsQuery.isLoading ? (
            <LogsSkeleton />
          ) : logsQuery.error ? (
            <EmptyState
              icon={Activity}
              title="Couldn't load activity logs"
              description={logsQuery.error.message}
            />
          ) : logsQuery.data ? (
            <AdminLogsPanel
              logs={logsQuery.data.logs}
              pagination={logsQuery.data.pagination}
              users={filterUsers}
              loading={logsQuery.isFetching}
              filters={logFilters}
              onFiltersChange={handleLogFiltersChange}
              onPageChange={setLogPage}
            />
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OverviewSkeleton(): ReactElement {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {Array.from({ length: 7 }).map((_value, index): ReactElement => (
          <Skeleton key={index} className="h-[118px] rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-[340px] rounded-3xl" />
    </div>
  );
}

function UsersSkeleton(): ReactElement {
  return (
    <div className="space-y-4">
      <Skeleton className="h-[76px] rounded-2xl" />
      <Skeleton className="h-[420px] rounded-3xl" />
    </div>
  );
}

function LogsSkeleton(): ReactElement {
  return (
    <div className="space-y-4">
      <Skeleton className="h-[200px] rounded-3xl" />
      <Skeleton className="h-[420px] rounded-3xl" />
    </div>
  );
}
