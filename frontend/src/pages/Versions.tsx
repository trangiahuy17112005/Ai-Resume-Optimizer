import { Fragment, useMemo, useState } from "react";
import type { ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  FileText,
  Layers,
  Minus,
  PenLine,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { SearchInput } from "../components/ui/Input";
import { Skeleton } from "../components/ui/Skeleton";
import { cn, relativeTime } from "../lib/utils";
import { useAllVersions } from "../hooks/useAnalytics";
import type { VersionItem } from "../services/analytics";

type VersionFilter = "all" | "upload" | "rewrite";

interface FilterOption {
  key: VersionFilter;
  label: string;
}

interface VersionTotals {
  all: number;
  uploads: number;
  rewrites: number;
}

interface ResumeVersionGroup {
  resumeId: string;
  resumeTitle: string;
  versions: VersionItem[];
  latestVersion: VersionItem;
  latestScore: number;
  netDelta: number | null;
}

interface ResumeGroupCardProps {
  group: ResumeVersionGroup;
  expanded: boolean;
  onToggle: () => void;
  onOpenResume: () => void;
}

interface TotalCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
}

const FILTERS: FilterOption[] = [
  { key: "all", label: "All versions" },
  { key: "upload", label: "Uploads" },
  { key: "rewrite", label: "Rewrites" },
];

function computeVersionDelta(
  versions: VersionItem[],
  index: number
): number | null {
  const current = versions[index];
  if (!current || current.score <= 0) return null;

  for (let i = index - 1; i >= 0; i -= 1) {
    if (versions[i].score > 0) {
      return current.score - versions[i].score;
    }
  }

  return null;
}

function DeltaIcon({ delta }: { delta: number }): ReactElement {
  if (delta > 0) return <TrendingUp size={11} strokeWidth={2.5} />;
  if (delta < 0) return <TrendingDown size={11} strokeWidth={2.5} />;
  return <Minus size={11} strokeWidth={2.5} />;
}

export default function Versions(): ReactElement {
  const navigate = useNavigate();
  const { data, isLoading, error } = useAllVersions();
  const [filter, setFilter] = useState<VersionFilter>("all");
  const [query, setQuery] = useState<string>("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const versions = useMemo((): VersionItem[] => (data ? data : []), [data]);
  const totals: VersionTotals = {
    all: versions.length,
    uploads: versions.filter((version) => version.sourceType === "upload")
      .length,
    rewrites: versions.filter((version) => version.sourceType === "rewrite")
      .length,
  };

  const groups = useMemo((): ResumeVersionGroup[] => {
    let matchingVersions = versions;

    if (filter === "upload") {
      matchingVersions = matchingVersions.filter(
        (version) => version.sourceType === "upload"
      );
    }

    if (filter === "rewrite") {
      matchingVersions = matchingVersions.filter(
        (version) => version.sourceType === "rewrite"
      );
    }

    if (query.trim()) {
      const normalizedQuery = query.toLowerCase();
      matchingVersions = matchingVersions.filter(
        (version) =>
          version.resumeTitle.toLowerCase().includes(normalizedQuery) ||
          version.label.toLowerCase().includes(normalizedQuery)
      );
    }

    const byResume = new Map<string, VersionItem[]>();
    for (const version of matchingVersions) {
      const list = byResume.get(version.resumeId);
      if (list) {
        list.push(version);
      } else {
        byResume.set(version.resumeId, [version]);
      }
    }

    const result: ResumeVersionGroup[] = [];
    byResume.forEach((items, resumeId) => {
      const sorted = [...items].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const latestVersion = sorted[sorted.length - 1];
      const scoredVersions = sorted.filter((item) => item.score > 0);
      const latestScored =
        scoredVersions.length > 0
          ? scoredVersions[scoredVersions.length - 1]
          : null;
      const firstScored = scoredVersions.length > 0 ? scoredVersions[0] : null;
      const netDelta =
        firstScored && latestScored && firstScored.id !== latestScored.id
          ? latestScored.score - firstScored.score
          : null;

      result.push({
        resumeId,
        resumeTitle: latestVersion.resumeTitle,
        versions: sorted,
        latestVersion,
        latestScore: latestScored ? latestScored.score : 0,
        netDelta,
      });
    });

    return result.sort(
      (a, b) =>
        new Date(b.latestVersion.createdAt).getTime() -
        new Date(a.latestVersion.createdAt).getTime()
    );
  }, [versions, filter, query]);

  function toggleGroup(resumeId: string, currentlyExpanded: boolean): void {
    setExpandedIds((prev) => ({
      ...prev,
      [resumeId]: !currentlyExpanded,
    }));
  }

  if (isLoading) {
    return <VersionsSkeleton />;
  }

  if (error) {
    return (
      <EmptyState
        icon={Layers}
        title="Couldn't load versions"
        description={error.message}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Versions"
        description="Grouped by resume — expand any CV to inspect its version progression and ATS score changes."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <TotalCard label="Total versions" value={totals.all} icon={Layers} />
        <TotalCard label="Uploads" value={totals.uploads} icon={FileText} />
        <TotalCard label="Rewrites" value={totals.rewrites} icon={PenLine} />
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-1 bg-[var(--surface)] border border-[var(--border)] p-1 rounded-full shadow-card">
          {FILTERS.map((option) => (
            <button
              key={option.key}
              onClick={() => setFilter(option.key)}
              className={cn(
                "h-8 px-3.5 text-xs font-medium rounded-full transition-colors",
                filter === option.key
                  ? "bg-blue-600 text-white"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <SearchInput
          className="w-full sm:w-[320px]"
          placeholder="Search resume or version label..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          leftIcon={<Search size={14} />}
        />
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No versions match"
          description={
            versions.length === 0
              ? "Upload a resume to start creating versions."
              : "Try a different filter or search term."
          }
        />
      ) : (
        <div className="space-y-4">
          {groups.map((group, index) => {
            const explicit = expandedIds[group.resumeId];
            const isExpanded =
              explicit !== undefined ? explicit : index === 0;

            return (
              <ResumeGroupCard
                key={group.resumeId}
                group={group}
                expanded={isExpanded}
                onToggle={() => toggleGroup(group.resumeId, isExpanded)}
                onOpenResume={() => navigate(`/resumes/${group.resumeId}`)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function ResumeGroupCard({
  group,
  expanded,
  onToggle,
  onOpenResume,
}: ResumeGroupCardProps): ReactElement {
  const firstLabel = group.versions[0].label;
  const lastLabel = group.latestVersion.label;
  const progressionLabel =
    group.versions.length > 1 ? `${firstLabel} → ${lastLabel}` : firstLabel;

  return (
    <Card className="p-0 overflow-hidden">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onToggle();
          }
        }}
        className="w-full flex items-center justify-between gap-4 p-5 cursor-pointer hover:bg-[var(--surface-2)]/50 transition-colors"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-12 w-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0">
            <FileText size={18} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display text-base font-semibold text-[var(--ink)] truncate">
                {group.resumeTitle}
              </span>
              <Badge tone="neutral">{progressionLabel}</Badge>
              <Badge tone="accent">
                {group.versions.length} version
                {group.versions.length > 1 ? "s" : ""}
              </Badge>
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-0.5">
              Latest update {relativeTime(group.latestVersion.createdAt)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {group.netDelta !== null && (
            <Badge
              tone={
                group.netDelta > 0
                  ? "success"
                  : group.netDelta < 0
                    ? "danger"
                    : "neutral"
              }
              className="hidden sm:inline-flex items-center gap-1"
            >
              <DeltaIcon delta={group.netDelta} />
              {group.netDelta > 0 ? "+" : ""}
              {group.netDelta} pts
            </Badge>
          )}

          {group.latestScore > 0 ? (
            <div className="text-right">
              <div className="font-display tabular text-xl font-semibold leading-none">
                {group.latestScore}
              </div>
              <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] mt-0.5">
                Latest ATS
              </div>
            </div>
          ) : (
            <Badge tone="neutral">No score</Badge>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              onOpenResume();
            }}
            className="hidden sm:inline-flex"
          >
            Open
            <ExternalLink size={12} />
          </Button>

          <span
            className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center text-[var(--ink-muted)] transition-transform duration-200",
              expanded ? "rotate-180" : ""
            )}
          >
            <ChevronDown size={16} />
          </span>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[var(--border)] bg-[var(--surface-2)]/35 p-5">
          <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1">
            {group.versions.map((version, index) => {
              const isUpload = version.sourceType === "upload";
              const isLatest = index === group.versions.length - 1;
              const delta = computeVersionDelta(group.versions, index);

              return (
                <Fragment key={version.id}>
                  <button
                    type="button"
                    onClick={onOpenResume}
                    className={cn(
                      "flex-1 min-w-[160px] text-left rounded-2xl p-4 border transition-all hover:shadow-card",
                      isLatest
                        ? "bg-[var(--accent-soft)] border-[var(--accent)]/35 shadow-card"
                        : "bg-[var(--surface)] border-[var(--border)]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div
                        className={cn(
                          "h-7 w-7 rounded-xl flex items-center justify-center",
                          isUpload
                            ? "bg-[var(--surface-2)] text-[var(--ink-muted)]"
                            : "bg-[var(--accent)] text-white"
                        )}
                      >
                        {isUpload ? <FileText size={13} /> : <PenLine size={13} />}
                      </div>
                      <Badge tone={isLatest ? "ink" : "neutral"}>
                        {version.label}
                      </Badge>
                    </div>

                    <div className="flex items-baseline gap-1">
                      <span className="font-display tabular text-2xl font-semibold leading-none tracking-tight text-[var(--ink)]">
                        {version.score > 0 ? version.score : "—"}
                      </span>
                      {version.score > 0 && (
                        <span className="text-[11px] text-[var(--ink-muted)]">
                          /100
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                      {isUpload ? "Upload" : "Rewrite pass"} ·{" "}
                      {relativeTime(version.createdAt)}
                    </div>

                    <div className="mt-2.5 min-h-[22px]">
                      {delta !== null ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tabular",
                            delta > 0 &&
                              "bg-[var(--accent-soft)] text-[var(--success)]",
                            delta < 0 &&
                              "bg-[var(--danger-soft)] text-[var(--danger)]",
                            delta === 0 &&
                              "bg-[var(--surface-2)] text-[var(--ink-muted)]",
                            isLatest && delta > 0 && "bg-white"
                          )}
                        >
                          <DeltaIcon delta={delta} />
                          {delta > 0 ? "+" : ""}
                          {delta} pts vs prev
                        </span>
                      ) : (
                        <span className="text-[10px] text-[var(--ink-muted)]">
                          {version.score > 0 ? "Baseline score" : "Not analyzed"}
                        </span>
                      )}
                    </div>
                  </button>

                  {index < group.versions.length - 1 && (
                    <div className="flex items-center justify-center shrink-0 text-[var(--ink-muted)]">
                      <ArrowRight size={15} />
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}

function TotalCard({ label, value, icon: Icon }: TotalCardProps): ReactElement {
  return (
    <Card>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 bg-[var(--accent-soft)] text-[var(--accent-strong)]">
          <Icon size={16} />
        </div>
        <div className="flex-1">
          <div className="text-xs text-[var(--ink-muted)]">{label}</div>
          <div className="font-display tabular text-2xl font-semibold tracking-tight">
            {value}
          </div>
        </div>
      </div>
    </Card>
  );
}

function VersionsSkeleton(): ReactElement {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-1/3 rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {Array.from({ length: 3 }).map((_value, index) => (
          <Skeleton key={index} className="h-[80px] rounded-2xl" />
        ))}
      </div>
      {Array.from({ length: 5 }).map((_value, index) => (
        <Skeleton key={index} className="h-[80px] rounded-2xl" />
      ))}
    </div>
  );
}
