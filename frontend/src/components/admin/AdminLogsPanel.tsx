import type { ChangeEvent, ReactElement } from "react";
import { Filter, ScrollText, X } from "lucide-react";

import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import { AdminPagination } from "./AdminPagination";
import {
  ACTIVITY_FILTER_OPTIONS,
  activityIcon,
  activityTone,
  parseActivityFilter,
} from "./activityMeta";
import { cn } from "../../lib/utils";
import type {
  AdminActivityLog,
  AdminLogFilters,
  AdminUser,
  Pagination,
} from "../../services/admin";

interface AdminLogsPanelProps {
  logs: AdminActivityLog[];
  pagination: Pagination;
  users: AdminUser[];
  loading: boolean;
  filters: AdminLogFilters;
  onFiltersChange: (filters: AdminLogFilters) => void;
  onPageChange: (page: number) => void;
}

const FIELD_CLASS =
  "h-10 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/15";

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString();
}

export function AdminLogsPanel({
  logs,
  pagination,
  users,
  loading,
  filters,
  onFiltersChange,
  onPageChange,
}: AdminLogsPanelProps): ReactElement {
  const hasFilters =
    filters.userId.length > 0 ||
    filters.type !== "all" ||
    filters.from.length > 0 ||
    filters.to.length > 0;

  function handleUserChange(event: ChangeEvent<HTMLSelectElement>): void {
    onFiltersChange({ ...filters, userId: event.target.value });
  }

  function handleTypeChange(event: ChangeEvent<HTMLSelectElement>): void {
    onFiltersChange({
      ...filters,
      type: parseActivityFilter(event.target.value),
    });
  }

  function handleFromChange(event: ChangeEvent<HTMLInputElement>): void {
    onFiltersChange({ ...filters, from: event.target.value });
  }

  function handleToChange(event: ChangeEvent<HTMLInputElement>): void {
    onFiltersChange({ ...filters, to: event.target.value });
  }

  function clearFilters(): void {
    onFiltersChange({ userId: "", type: "all", from: "", to: "" });
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display text-base font-semibold tracking-tight text-[var(--ink)] flex items-center gap-2">
              <Filter size={15} className="text-[var(--accent-strong)]" />
              Activity logs
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              System-wide activity metadata only — resume content is never
              exposed.
            </p>
          </div>
          <Badge tone="neutral">{pagination.total}</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] uppercase tracking-wide font-semibold text-[var(--ink-muted)]">
              User
            </span>
            <select
              value={filters.userId}
              onChange={handleUserChange}
              className={FIELD_CLASS}
            >
              <option value="">All users</option>
              {users.map((user): ReactElement => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] uppercase tracking-wide font-semibold text-[var(--ink-muted)]">
              Action type
            </span>
            <select
              value={filters.type}
              onChange={handleTypeChange}
              className={FIELD_CLASS}
            >
              {ACTIVITY_FILTER_OPTIONS.map((option): ReactElement => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] uppercase tracking-wide font-semibold text-[var(--ink-muted)]">
              From
            </span>
            <input
              type="date"
              value={filters.from}
              onChange={handleFromChange}
              className={FIELD_CLASS}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] uppercase tracking-wide font-semibold text-[var(--ink-muted)]">
              To
            </span>
            <input
              type="date"
              value={filters.to}
              onChange={handleToChange}
              className={FIELD_CLASS}
            />
          </label>
        </div>

        {hasFilters && (
          <div className="mt-4 flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearFilters}
            >
              <X size={13} />
              Clear filters
            </Button>
          </div>
        )}
      </Card>

      {logs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="No activity found"
          description={
            hasFilters
              ? "No events match these filters — try a different one."
              : "Activity from all users will show up here."
          }
        />
      ) : (
        <Card className="!p-0 overflow-hidden">
          <div
            className={cn(
              "divide-y divide-[var(--border)]",
              loading && "opacity-60"
            )}
          >
            {logs.map((entry): ReactElement => {
              const Icon = activityIcon(entry.type);

              return (
                <div
                  key={entry.id}
                  className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-start"
                >
                  <div className="h-9 w-9 shrink-0 rounded-xl bg-[var(--surface-2)] flex items-center justify-center text-[var(--ink-muted)]">
                    <Icon size={15} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[var(--ink)] truncate">
                      {entry.title}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5 truncate">
                      {entry.subtitle}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-1 truncate">
                      {entry.userName}
                      {entry.userEmail ? ` · ${entry.userEmail}` : ""}
                    </div>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <Badge tone={activityTone(entry.type)}>
                      {entry.label}
                    </Badge>
                    <div className="text-[10px] text-[var(--ink-muted)] mt-1 tabular">
                      {formatDateTime(entry.createdAt)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {logs.length > 0 && (
        <AdminPagination
          pagination={pagination}
          onPageChange={onPageChange}
          disabled={loading}
        />
      )}
    </div>
  );
}
