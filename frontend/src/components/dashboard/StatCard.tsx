import type { ReactElement } from "react";
import type { LucideIcon } from "lucide-react";

import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { cn } from "../../lib/utils";

interface StatCardProps {
  label: string;
  value?: string | number | null;
  suffix?: string;
  delta?: number | null;
  deltaSuffix?: string;
  icon?: LucideIcon;
  accent?: boolean;
}

export function StatCard({
  label,
  value,
  suffix,
  delta,
  deltaSuffix = "%",
  icon: Icon,
  accent = false,
}: StatCardProps): ReactElement {
  const positive = delta == null ? null : delta >= 0;
  const displayValue = value == null || value === "" ? "—" : value;

  return (
    <Card
      variant={accent ? "accent" : "default"}
      className={cn("relative overflow-hidden", accent && "text-white")}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-center gap-2">
          {Icon && (
            <div
              className={cn(
                "h-7 w-7 rounded-full flex items-center justify-center",
                accent
                  ? "bg-white/15 text-white"
                  : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
              )}
            >
              <Icon size={14} />
            </div>
          )}
          <span
            className={cn(
              "text-xs truncate",
              accent ? "text-white/70" : "text-[var(--ink-muted)]"
            )}
          >
            {label}
          </span>
        </div>

        <div className="flex items-baseline gap-1">
          <span className="font-display tabular text-3xl font-semibold tracking-tight">
            {displayValue}
          </span>
          {suffix && (
            <span
              className={cn(
                "text-sm font-medium",
                accent ? "text-white/70" : "text-[var(--ink-muted)]"
              )}
            >
              {suffix}
            </span>
          )}
        </div>

        {delta != null && (
          <div>
            <Badge tone={accent ? "ink" : positive ? "success" : "danger"}>
              {positive ? "+" : ""}
              {delta}
              {deltaSuffix}
            </Badge>
          </div>
        )}
      </div>
    </Card>
  );
}
