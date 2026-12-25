import type { ReactElement } from "react";

import { Card } from "../ui/Card";
import { Skeleton } from "../ui/Skeleton";
import { useInterviewStats } from "../../hooks/useInterviews";

interface StatTileProps {
  label: string;
  value: string;
  suffix?: string;
  accent?: boolean;
}

function StatTile({
  label,
  value,
  suffix,
  accent,
}: StatTileProps): ReactElement {
  return (
    <Card padding="sm" className="min-w-0">
      <div className="text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
        {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1">
        <span
          className={
            accent
              ? "tabular-nums font-display text-2xl font-semibold text-[var(--success)]"
              : "tabular-nums font-display text-2xl font-semibold text-[var(--ink)]"
          }
        >
          {value}
        </span>
        {suffix && (
          <span className="text-xs text-[var(--ink-muted)]">{suffix}</span>
        )}
      </div>
    </Card>
  );
}

export function InterviewStats(): ReactElement | null {
  const { data: stats, isLoading } = useInterviewStats();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Skeleton className="h-[74px] rounded-2xl" />
        <Skeleton className="h-[74px] rounded-2xl" />
        <Skeleton className="h-[74px] rounded-2xl" />
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <StatTile label="Sessions" value={String(stats.totalSessions)} />
      <StatTile label="Completed" value={String(stats.completedSessions)} />
      <StatTile
        label="Average score"
        value={stats.averageScore > 0 ? String(stats.averageScore) : "—"}
        suffix={stats.averageScore > 0 ? "/100" : undefined}
        accent={stats.averageScore > 0}
      />
    </div>
  );
}
