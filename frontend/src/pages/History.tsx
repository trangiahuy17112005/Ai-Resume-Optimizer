import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bot,
  Download,
  History as HistoryIcon,
  Mail,
  PenLine,
  Target,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { cn, relativeTime } from "../lib/utils";
import { useHistory } from "../hooks/useAnalytics";
import type { ActivityItem } from "../services/analytics";

type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "ink";

type HistoryFilter =
  | "all"
  | "upload"
  | "analyze"
  | "rewrite"
  | "match"
  | "cover_letter"
  | "interview"
  | "export";

interface FilterOption {
  key: HistoryFilter;
  label: string;
  icon: LucideIcon;
}

interface IconMap {
  [key: string]: LucideIcon;
}

interface ToneMap {
  [key: string]: BadgeTone;
}

const FILTERS: FilterOption[] = [
  { key: "all", label: "All", icon: HistoryIcon },
  { key: "upload", label: "Uploads", icon: Upload },
  { key: "analyze", label: "Analyses", icon: BarChart3 },
  { key: "rewrite", label: "Rewrites", icon: PenLine },
  { key: "match", label: "ATS Match", icon: Target },
  { key: "cover_letter", label: "Cover Letters", icon: Mail },
  { key: "interview", label: "Interviews", icon: Bot },
  { key: "export", label: "Exports", icon: Download },
];

const ICONS: IconMap = {
  upload: Upload,
  analyze: BarChart3,
  rewrite: PenLine,
  export: Download,
  match: Target,
  cover_letter: Mail,
  interview: Bot,
};

const TONES: ToneMap = {
  upload: "neutral",
  analyze: "accent",
  rewrite: "warning",
  export: "success",
  match: "accent",
  cover_letter: "success",
  interview: "ink",
};

// Route each activity type to the place where the user can continue it.
function eventRoute(event: ActivityItem): string | null {
  if (event.type === "match") return "/ats-match";
  if (event.type === "cover_letter") return "/cover-letters";
  if (event.type === "interview") return "/interview";
  if (event.resumeId) return `/resumes/${event.resumeId}`;
  return null;
}

function dayKey(date: string | Date): string {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a: Date, b: Date): boolean =>
    a.toDateString() === b.toDateString();

  if (isSameDay(d, today)) return "Today";
  if (isSameDay(d, yesterday)) return "Yesterday";

  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: d.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

export default function History(): ReactElement {
  const nav = useNavigate();
  const { data, isLoading, error } = useHistory();
  const [filter, setFilter] = useState<HistoryFilter>("all");

  const events: ActivityItem[] = useMemo(
    (): ActivityItem[] => (data ? data.events : []),
    [data]
  );
  const filtered = useMemo((): ActivityItem[] => {
    if (filter === "all") return events;

    return events.filter((event) => event.type === filter);
  }, [events, filter]);

  const grouped = useMemo((): [string, ActivityItem[]][] => {
    const groups = new Map<string, ActivityItem[]>();

    for (const event of filtered) {
      const key = dayKey(event.at);

      if (!groups.has(key)) groups.set(key, []);

      const bucket = groups.get(key);
      if (bucket) bucket.push(event);
    }

    return Array.from(groups.entries());
  }, [filtered]);

  if (isLoading) return <HistorySkeleton />;

  if (error) {
    return (
      <EmptyState
        icon={HistoryIcon}
        title="Couldn't load history"
        description={error.message}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="History"
        description="Everything you've done across resumes, matches, cover letters, and interviews, in time order."
      />

      <div className="flex w-fit max-w-full flex-wrap items-center gap-1 bg-[var(--surface)] border border-[var(--border)] p-1 rounded-[22px] shadow-card">
        {FILTERS.map((option) => {
          const Icon = option.icon;
          const isActive = filter === option.key;

          return (
            <button
              key={option.key}
              onClick={() => setFilter(option.key)}
              className={cn(
                "h-9 px-3.5 text-xs font-medium rounded-full transition-colors inline-flex items-center gap-1.5 whitespace-nowrap",
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              )}
            >
              <Icon size={13} />
              {option.label}
            </button>
          );
        })}
      </div>

      {grouped.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="No activity yet"
          description={
            filter === "all"
              ? "Once you upload, analyze, or rewrite a resume — or run an ATS match, cover letter, interview, or export — events show up here."
              : "No events match this filter — try a different one."
          }
        />
      ) : (
        <div className="space-y-7">
          {grouped.map(([day, items]) => (
            <div key={day}>
              <div className="flex items-center gap-3 mb-3">
                <h3 className="text-xs uppercase tracking-wide font-semibold text-[var(--ink-muted)]">
                  {day}
                </h3>
                <div className="flex-1 h-px bg-[var(--border)]" />
                <span className="text-[10px] text-[var(--ink-muted)] tabular">
                  {items.length}
                </span>
              </div>
              <Card className="!p-0 overflow-hidden">
                {items.map((event, index) => {
                  const Icon = ICONS[event.type] || HistoryIcon;

                  return (
                    <button
                      key={event.id}
                      onClick={() => {
                        const target = eventRoute(event);
                        if (target) nav(target);
                      }}
                      className={cn(
                        "w-full text-left flex items-start gap-3 px-5 py-3.5 hover:bg-[var(--surface-2)] transition-colors",
                        index > 0 && "border-t border-[var(--border)]"
                      )}
                    >
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-[var(--surface-2)] flex items-center justify-center text-[var(--ink-muted)]">
                        <Icon size={15} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">
                          {event.title}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                          {event.subtitle}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <Badge tone={TONES[event.type] || "neutral"}>
                          {event.label}
                        </Badge>
                        <div className="text-[10px] text-[var(--ink-muted)] mt-1">
                          {relativeTime(event.at)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function HistorySkeleton(): ReactElement {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-1/3 rounded-2xl" />
      <Skeleton className="h-11 w-full max-w-[420px] rounded-full" />
      {Array.from({ length: 3 }).map((_value, index) => (
        <div key={index} className="space-y-3">
          <Skeleton className="h-4 w-24 rounded-full" />
          <Skeleton className="h-[240px] rounded-3xl" />
        </div>
      ))}
    </div>
  );
}