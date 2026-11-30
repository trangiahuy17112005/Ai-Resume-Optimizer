import { useNavigate } from "react-router-dom";
import type { ReactElement } from "react";
import {
  Gauge,
  Layers,
  Lightbulb,
  KeyRound,
  UploadCloud,
  Sparkles,
} from "lucide-react";

import { StatCard } from "../components/dashboard/StatCard";
import { ScoreEvolutionChart } from "../components/dashboard/ScoreEvolutionChart";
import { AtsGauge } from "../components/dashboard/AtsGauge";
import { ProfileCard } from "../components/dashboard/ProfileCard";
import { VersionStack } from "../components/dashboard/VersionStack";
import { ActivityFeed } from "../components/dashboard/ActivityFeed";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useAuth } from "../context/AuthContext";
import { useDashboard } from "../hooks/useDashboard";
import type { SparkPoint } from "../services/analytics";

interface NoAnalysisCardProps {
  onAction?: () => void;
}

function lastSparkValue(spark: SparkPoint[]): number | null {
  return spark.length > 0 ? spark[spark.length - 1].v : null;
}

function sparkDelta(spark: SparkPoint[]): number | null {
  if (spark.length === 0) return null;

  return spark[spark.length - 1].v - spark[0].v;
}

export default function Dashboard(): ReactElement {
  const { user } = useAuth();
  const nav = useNavigate();
  const { data, isLoading, error } = useDashboard();

  if (isLoading) return <DashboardSkeleton />;

  if (error) {
    return (
      <EmptyState
        icon={Gauge}
        title="Couldn't load your dashboard"
        description={error.message}
      />
    );
  }

  if (!data) {
    return <DashboardSkeleton />;
  }

  const { kpi, scoreSeries, versions, activity, profileStats } = data;

  const resumesStat = profileStats.find((stat) => stat.label === "Resumes");
  const totalResumes = resumesStat ? resumesStat.value : versions.length;

  if (!totalResumes) {
    return (
      <EmptyState
        icon={UploadCloud}
        title="Welcome — let's roast your resume"
        description="Upload a PDF to get an instant ATS score, fixable issues, your strengths, and AI-rewritten bullets."
        action={
          <Button variant="accent" size="lg" onClick={() => nav("/resumes")}>
            Upload your first resume
          </Button>
        }
      />
    );
  }

  const latestScore =
    scoreSeries.length > 0 ? scoreSeries[scoreSeries.length - 1].score : null;
  const firstScore = scoreSeries.length > 0 ? scoreSeries[0].score : null;
  const evolutionDelta =
    latestScore != null && firstScore != null ? latestScore - firstScore : 0;

  const issuesValue = lastSparkValue(kpi.spark3);
  const keywordsValue = lastSparkValue(kpi.spark4);
  const latestVersion =
    versions.length > 0 ? versions[versions.length - 1] : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="ATS Score"
          value={latestScore != null ? latestScore : "—"}
          suffix={latestScore != null ? "/ 100" : undefined}
          delta={evolutionDelta}
          chart="bars"
          data={kpi.spark1}
          icon={Gauge}
        />
        <StatCard
          label="Versions"
          value={versions.length}
          chart="line"
          data={kpi.spark2}
          icon={Layers}
        />
        <StatCard
          label="Issues Identified"
          value={issuesValue != null ? issuesValue : "—"}
          delta={sparkDelta(kpi.spark3)}
          chart="line"
          data={kpi.spark3}
          icon={Lightbulb}
        />
        <StatCard
          label="Keywords Matched"
          value={keywordsValue != null ? keywordsValue : "—"}
          delta={sparkDelta(kpi.spark4)}
          chart="line"
          data={kpi.spark4}
          icon={KeyRound}
          accent
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6">
          {scoreSeries.length > 0 ? (
            <ScoreEvolutionChart
              data={scoreSeries}
              currentScore={latestScore != null ? latestScore : 0}
              delta={evolutionDelta}
            />
          ) : (
            <NoAnalysisCard onAction={() => nav("/resumes")} />
          )}
        </div>
        <div className="lg:col-span-3">
          {latestScore != null ? (
            <AtsGauge score={latestScore} delta={evolutionDelta} />
          ) : (
            <Card className="h-full flex items-center justify-center text-center">
              <div className="font-display text-sm font-semibold mb-1">
                No score yet
              </div>
              <div className="text-xs text-[var(--ink-muted)]">
                Run analysis to populate
              </div>
            </Card>
          )}
        </div>
        <div className="lg:col-span-3">
          <ProfileCard user={user} stats={profileStats} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          {versions.length > 0 ? (
            <VersionStack
              versions={versions}
              resumeTitle={latestVersion ? latestVersion.title : undefined}
            />
          ) : (
            <Card className="h-full flex items-center justify-center text-center min-h-[200px]">
              <div className="font-display text-sm font-semibold mb-1">
                No versions yet
              </div>
              <div className="text-xs text-[var(--ink-muted)]">
                Versions appear after you analyze and rewrite
              </div>
            </Card>
          )}
        </div>
        <div className="lg:col-span-5">
          {activity.length > 0 ? (
            <ActivityFeed items={activity} />
          ) : (
            <Card className="h-full flex items-center justify-center text-center min-h-[200px]">
              <div className="font-display text-sm font-semibold mb-1">
                Quiet here
              </div>
              <div className="text-xs text-[var(--ink-muted)]">
                Your activity feed lights up after you analyze
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function NoAnalysisCard({ onAction }: NoAnalysisCardProps): ReactElement {
  return (
    <Card className="h-full flex flex-col items-center justify-center text-center min-h-[300px]">
      <div className="h-14 w-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center mb-3">
        <Sparkles size={22} />
      </div>
      <div className="font-display text-base font-semibold tracking-tight">
        Ready when you are
      </div>
      <p className="text-sm text-[var(--ink-muted)] mt-1 max-w-sm">
        You've uploaded a resume — run analysis to see your ATS score, fixable
        issues, and rewrite suggestions.
      </p>
      {onAction && (
        <Button variant="accent" size="md" className="mt-4" onClick={onAction}>
          <Sparkles size={14} /> Analyze now
        </Button>
      )}
    </Card>
  );
}

function DashboardSkeleton(): ReactElement {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_value, index) => (
          <Skeleton key={index} className="h-[130px] rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Skeleton className="lg:col-span-7 h-[300px] rounded-3xl" />
        <Skeleton className="lg:col-span-3 h-[300px] rounded-3xl" />
        <Skeleton className="lg:col-span-2 h-[300px] rounded-3xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Skeleton className="lg:col-span-7 h-[260px] rounded-3xl" />
        <Skeleton className="lg:col-span-3 h-[260px] rounded-3xl" />
        <Skeleton className="lg:col-span-2 h-[260px] rounded-3xl" />
      </div>
    </div>
  );
}
