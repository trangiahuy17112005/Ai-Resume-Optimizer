import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  FileText,
  Layers,
  PenLine,
  Search,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import { Badge } from "../components/ui/Badge";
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

interface VersionRowProps {
  version: VersionItem;
  onClick: () => void;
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

export default function Versions(): ReactElement {
  const navigate = useNavigate();
  const { data, isLoading, error } = useAllVersions();
  const [filter, setFilter] = useState<VersionFilter>("all");
  const [query, setQuery] = useState<string>("");

  const versions = useMemo((): VersionItem[] => (data ? data : []), [data]);
  const totals: VersionTotals = {
    all: versions.length,
    uploads: versions.filter((version) => version.sourceType === "upload")
      .length,
    rewrites: versions.filter((version) => version.sourceType === "rewrite")
      .length,
  };

  const filtered = useMemo((): VersionItem[] => {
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

    return matchingVersions;
  }, [versions, filter, query]);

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
        description="Every iteration across every resume, in one place."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <TotalCard label="Total versions" value={totals.all} icon={Layers} />
        <TotalCard label="Uploads" value={totals.uploads} icon={FileText} />
        <TotalCard
          label="Rewrites"
          value={totals.rewrites}
          icon={PenLine}
        />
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
                  ? "bg-[var(--ink)] text-[var(--bg)]"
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

      {filtered.length === 0 ? (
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
        <div className="space-y-3">
          {filtered.map((version) => (
            <VersionRow
              key={version.id}
              version={version}
              onClick={() => navigate(`/resumes/${version.resumeId}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function VersionRow({ version, onClick }: VersionRowProps): ReactElement {
  const isUpload = version.sourceType === "upload";

  return (
    <Card onClick={onClick} className="cursor-pointer flex items-center gap-4">
      <div
        className={cn(
          "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0",
          isUpload
            ? "bg-[var(--surface-2)] text-[var(--ink-muted)]"
            : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
        )}
      >
        {isUpload ? <FileText size={18} /> : <PenLine size={18} />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-display text-base font-semibold tabular">
            {version.label}
          </span>
          <span className="text-[var(--ink-muted)] text-sm truncate">
            {version.resumeTitle}
          </span>
        </div>
        <div className="text-xs text-[var(--ink-muted)] mt-0.5">
          {isUpload ? "Uploaded" : "Rewritten"} {relativeTime(version.createdAt)}
        </div>
      </div>

      {version.score != null ? (
        <div className="text-right shrink-0">
          <div className="font-display tabular text-xl font-semibold">
            {version.score}
          </div>
          <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)]">
            ATS
          </div>
        </div>
      ) : (
        <Badge tone="neutral">No score</Badge>
      )}

      <Badge
        tone={isUpload ? "neutral" : "accent"}
        className="capitalize"
      >
        {version.sourceType}
      </Badge>

      <ChevronRight size={16} className="text-[var(--ink-muted)]" />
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
