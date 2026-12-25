import { useNavigate } from "react-router-dom";
import type { ReactElement, ReactNode } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  TrendingUp,
  Trophy,
  Sparkles,
  AlertCircle,
  ChevronRight,
  BarChart3,
  FileSearch,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
import { useInsights } from "../hooks/useAnalytics";

type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "ink";

interface KpiProps {
  label: string;
  value: number;
  suffix?: string;
  sub?: string;
  icon: LucideIcon;
  accent?: boolean;
}

interface TooltipPoint {
  value?: number;
  payload?: {
    resumeTitle?: string;
  };
}

interface ScoreTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<TooltipPoint>;
}

interface ScopedEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

interface SingleScoreTrendProps {
  score: number;
  resumeTitle: string;
  at: Date;
}

const SEV_TONE: { low: BadgeTone; medium: BadgeTone; high: BadgeTone } = {
  low: "neutral",
  medium: "warning",
  high: "danger",
};

export default function Insights(): ReactElement {
  const nav = useNavigate();
  const { data, isLoading, error } = useInsights();

  if (isLoading) return <InsightsSkeleton />;

  if (error) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Couldn't load insights"
        description={error.message}
      />
    );
  }

  if (!data) {
    return <InsightsSkeleton />;
  }

  const isEmpty = data.empty || data.totalAnalyses === 0;
  const bestScoreTitle = data.bestScore.resumeTitle.trim();

  const trend = (data.scoreTrend ? data.scoreTrend : []).map((point, index) => ({
    label: `#${index + 1}`,
    score: point.score,
    at: point.at,
    resumeTitle: point.resumeTitle,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Insights"
        description="Patterns across all your resumes and analyses."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Kpi
          label="Average ATS Score"
          value={data.averageScore}
          suffix="/ 100"
          icon={TrendingUp}
        />
        <Kpi
          label="Best Score"
          value={data.bestScore.value}
          suffix="/ 100"
          sub={bestScoreTitle ? bestScoreTitle : undefined}
          icon={Trophy}
        />
        <Kpi
          label="Total Analyses"
          value={data.totalAnalyses}
          icon={FileSearch}
        />
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-base">Score Trend</CardTitle>
            <CardDescription className="mt-1">
              Every analysis you've run, chronologically
            </CardDescription>
          </div>
        </CardHeader>
        {data.scoreTrend.length === 0 ? (
          <ScopedEmptyState
            icon={TrendingUp}
            title="No score trend yet"
            description={
              isEmpty
                ? "Upload and analyze a resume to start tracking your ATS score over time."
                : "Run an analysis to start tracking your ATS score over time."
            }
            action={
              <Button
                variant="accent"
                size="sm"
                onClick={() => nav("/resumes")}
              >
                Go to resumes
              </Button>
            }
          />
        ) : data.scoreTrend.length === 1 ? (
          <SingleScoreTrend
            score={trend[0].score}
            resumeTitle={trend[0].resumeTitle}
            at={trend[0].at}
          />
        ) : (
          <div className="h-[240px] -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trend}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="iScoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--accent)"
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--accent)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="var(--border)"
                  vertical={false}
                  strokeDasharray="3 4"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "var(--ink-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: "var(--ink-muted)" }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip content={<ScoreTooltip />} />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  fill="url(#iScoreFill)"
                  dot={{
                    r: 3.5,
                    stroke: "var(--accent)",
                    fill: "var(--surface)",
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="text-base">Recurring Issues</CardTitle>
              <CardDescription className="mt-1">
                What comes up most often across your analyses
              </CardDescription>
            </div>
          </CardHeader>
          {data.topIssues.length === 0 ? (
            <ScopedEmptyState
              icon={AlertCircle}
              title="No issues recorded yet"
              description={
                isEmpty
                  ? "Analyze a resume to see the issues that come up most often."
                  : "Your analyses haven't surfaced recurring issues."
              }
            />
          ) : (
            <div className="space-y-3">
              {data.topIssues.map((issue, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-xl bg-[var(--surface-2)] flex items-center justify-center text-[var(--ink-muted)] shrink-0">
                    <AlertCircle size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {issue.title}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge tone={SEV_TONE[issue.severity] || "neutral"}>
                        {issue.severity}
                      </Badge>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {issue.count}× across analyses
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle className="text-base">Most-Missed Keywords</CardTitle>
              <CardDescription className="mt-1">
                Words ATS expected but didn't see
              </CardDescription>
            </div>
          </CardHeader>
          {data.topMissingKeywords.length === 0 ? (
            <ScopedEmptyState
              icon={FileSearch}
              title="No missing keywords yet"
              description={
                isEmpty
                  ? "Analyze a resume to see which ATS keywords are missing."
                  : "Nothing missing across your analyses — nice."
              }
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {data.topMissingKeywords.map((keyword, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--surface)] border border-[var(--border)] text-[var(--ink)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--danger)] shrink-0" />
                  {keyword.keyword}
                  <span className="tabular text-[10px] font-semibold text-[var(--danger)]">
                    ×{keyword.count}
                  </span>
                </span>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-base">Your Keyword Anchors</CardTitle>
            <CardDescription className="mt-1">
              Words ATS consistently sees on your resumes
            </CardDescription>
          </div>
        </CardHeader>
        {data.topPresentKeywords.length === 0 ? (
          <ScopedEmptyState
            icon={Sparkles}
            title="No keyword anchors yet"
            description={
              isEmpty
                ? "Analyze a resume to see the keywords ATS consistently finds."
                : "Recurring keywords from your analyses will appear here."
            }
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            {data.topPresentKeywords.map((keyword, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--surface)] border border-[var(--border)] text-[var(--ink)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                {keyword.keyword}
                <span className="tabular text-[10px] font-semibold text-[var(--accent-strong)]">
                  ×{keyword.count}
                </span>
              </span>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-base">By Resume</CardTitle>
            <CardDescription className="mt-1">
              How each of your resumes is performing
            </CardDescription>
          </div>
        </CardHeader>
        {data.resumePerformance.length === 0 ? (
          <ScopedEmptyState
            icon={BarChart3}
            title="No analyzed resumes yet"
            description={
              isEmpty
                ? "Analyze a resume to see how each one is performing."
                : "Per-resume performance appears once an analysis completes."
            }
          />
        ) : (
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-[var(--ink-muted)] border-b border-[var(--border)]">
                  <th className="px-2 py-2 font-medium">Resume</th>
                  <th className="px-2 py-2 font-medium text-right">Latest</th>
                  <th className="px-2 py-2 font-medium text-right">Best</th>
                  <th className="px-2 py-2 font-medium text-right">
                    Improvement
                  </th>
                  <th className="px-2 py-2 font-medium text-right">Analyses</th>
                  <th className="px-2 py-2 w-8" />
                </tr>
              </thead>
              <tbody>
                {data.resumePerformance.map((resume) => (
                  <tr
                    key={resume.resumeId}
                    onClick={() => nav(`/resumes/${resume.resumeId}`)}
                    className="border-b border-[var(--border)] hover:bg-[var(--surface-2)] cursor-pointer transition-colors"
                  >
                    <td className="px-2 py-3 font-medium truncate max-w-[260px]">
                      {resume.title}
                    </td>
                    <td className="px-2 py-3 text-right tabular font-display font-semibold">
                      {resume.latestScore}
                    </td>
                    <td className="px-2 py-3 text-right tabular text-[var(--ink-muted)]">
                      {resume.bestScore}
                    </td>
                    <td className="px-2 py-3 text-right">
                      <Badge
                        tone={
                          resume.improvement > 0
                            ? "success"
                            : resume.improvement < 0
                              ? "danger"
                              : "neutral"
                        }
                      >
                        {resume.improvement >= 0 ? "+" : ""}
                        {resume.improvement}
                      </Badge>
                    </td>
                    <td className="px-2 py-3 text-right tabular text-[var(--ink-muted)]">
                      {resume.analysesCount}
                    </td>
                    <td className="px-2 py-3 text-[var(--ink-muted)]">
                      <ChevronRight size={14} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function ScopedEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: ScopedEmptyStateProps): ReactElement {
  return (
    <div className="flex flex-col items-center justify-center text-center px-4 py-10">
      <div className="h-11 w-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center mb-3">
        <Icon size={18} />
      </div>
      <div className="font-display text-sm font-semibold tracking-tight text-[var(--ink)]">
        {title}
      </div>
      <p className="text-xs text-[var(--ink-muted)] mt-1 max-w-sm">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function ScoreTooltip({
  active,
  payload,
}: ScoreTooltipProps): ReactElement | null {
  if (!active || !payload || payload.length === 0) return null;

  const point = payload[0];
  const title =
    point.payload && point.payload.resumeTitle ? point.payload.resumeTitle : "";

  return (
    <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-hover px-3 py-2 text-xs">
      <div className="text-[var(--ink-muted)]">{title}</div>
      <div className="font-display tabular text-base font-semibold mt-0.5">
        {point.value} / 100
      </div>
    </div>
  );
}

function formatTrendDate(at: Date): string {
  const date = new Date(at);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString();
}

function SingleScoreTrend({
  score,
  resumeTitle,
  at,
}: SingleScoreTrendProps): ReactElement {
  const trimmedTitle = resumeTitle.trim();
  const displayTitle = trimmedTitle.length > 0 ? trimmedTitle : "Resume";
  const dateLabel = formatTrendDate(at);
  const safeScore = Math.max(0, Math.min(100, score));

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative h-14 w-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0">
            <TrendingUp size={22} />
            <span className="absolute -bottom-1.5 -right-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--accent)] px-1.5 text-[11px] font-semibold text-white ring-2 ring-[var(--surface-2)]">
              #1
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[var(--ink-muted)]">
              Latest analysis
            </div>
            <div
              className="mt-0.5 text-sm font-semibold text-[var(--ink)] truncate"
              title={displayTitle}
            >
              {displayTitle}
            </div>
            {dateLabel.length > 0 && (
              <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                {dateLabel}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-baseline gap-1.5 shrink-0">
          <span className="font-display tabular text-4xl font-semibold leading-none tracking-tight text-[var(--accent-strong)]">
            {score}
          </span>
          <span className="text-sm text-[var(--ink-muted)]">/ 100</span>
        </div>
      </div>

      <div
        className="relative mt-5 h-2 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-[var(--accent)]"
          style={{ width: `${safeScore}%` }}
        />
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-muted)]">
        <TrendingUp size={14} className="shrink-0" />
        <span>Run another analysis to see your score trend.</span>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  suffix,
  sub,
  icon: Icon,
  accent,
}: KpiProps): ReactElement {
  return (
    <Card variant={accent ? "accent" : "default"}>
      <div className="flex items-start justify-between">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <div
              className={`h-7 w-7 rounded-full flex items-center justify-center ${
                accent
                  ? "bg-white/15 text-white"
                  : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
              }`}
            >
              <Icon size={14} />
            </div>
            <span
              className={`text-xs ${accent ? "text-white/70" : "text-[var(--ink-muted)]"}`}
            >
              {label}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-display tabular text-3xl font-semibold tracking-tight">
              {value}
            </span>
            {suffix && (
              <span
                className={`text-sm ${accent ? "text-white/70" : "text-[var(--ink-muted)]"}`}
              >
                {suffix}
              </span>
            )}
          </div>
          {sub && (
            <div
              className={`text-xs truncate ${accent ? "text-white/80" : "text-[var(--ink-muted)]"}`}
            >
              {sub}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function InsightsSkeleton(): ReactElement {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-1/3 rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {Array.from({ length: 3 }).map((_value, index) => (
          <Skeleton key={index} className="h-[120px] rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-[300px] rounded-3xl" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Skeleton className="h-[300px] rounded-3xl" />
        <Skeleton className="h-[300px] rounded-3xl" />
      </div>
    </div>
  );
}
