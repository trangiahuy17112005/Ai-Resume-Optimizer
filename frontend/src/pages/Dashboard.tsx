import { useNavigate } from "react-router-dom";
import type { ReactElement } from "react";
import {
  Activity,
  Gauge,
  Layers,
  UploadCloud,
  Sparkles,
  FileSearch,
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
  const isEmptyLibrary = totalResumes === 0;

  const latestScore =
    scoreSeries.length > 0 ? scoreSeries[scoreSeries.length - 1].score : null;
  const firstScore = scoreSeries.length > 0 ? scoreSeries[0].score : null;
  const evolutionDelta =
    latestScore != null && firstScore != null ? latestScore - firstScore : 0;

  const uploadsValue = lastSparkValue(kpi.spark1);
  const analysesValue = lastSparkValue(kpi.spark2);
  const rewritesValue = lastSparkValue(kpi.spark3);
  const averageScoreValue = lastSparkValue(kpi.spark4);
  const hasAnalyses = analysesValue != null && analysesValue > 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Avg ATS Score"
          value={
            hasAnalyses && averageScoreValue != null ? averageScoreValue : 0
          }
          suffix="/ 100"
          delta={hasAnalyses ? sparkDelta(kpi.spark4) : null}
          deltaSuffix=" pts"
          icon={Gauge}
        />
        <StatCard
          label="Uploads"
          value={uploadsValue != null ? uploadsValue : totalResumes}
          delta={
            uploadsValue != null && uploadsValue > 0
              ? sparkDelta(kpi.spark1)
              : null
          }
          deltaSuffix=""
          icon={UploadCloud}
        />
        <StatCard
          label="Analyses"
          value={analysesValue != null ? analysesValue : 0}
          delta={
            analysesValue != null && analysesValue > 0
              ? sparkDelta(kpi.spark2)
              : null
          }
          deltaSuffix=""
          icon={FileSearch}
        />
        <StatCard
          label="Rewrites"
          value={rewritesValue != null ? rewritesValue : 0}
          delta={
            rewritesValue != null && rewritesValue > 0
              ? sparkDelta(kpi.spark3)
              : null
          }
          deltaSuffix=""
          icon={Layers}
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
          ) : isEmptyLibrary ? (
            <EmptyState
              icon={UploadCloud}
              title="No score trend yet"
              description="Upload and analyze your first resume to start tracking your ATS score."
              action={
                <Button
                  variant="accent"
                  size="md"
                  onClick={() => nav("/resumes")}
                >
                  <UploadCloud size={14} /> Upload your first resume
                </Button>
              }
              className="h-full min-h-[300px] justify-center py-10"
            />
          ) : (
            <NoAnalysisCard onAction={() => nav("/resumes")} />
          )}
        </div>
        <div className="lg:col-span-3">
          {latestScore != null ? (
            <AtsGauge score={latestScore} delta={evolutionDelta} />
          ) : (
            <Card className="h-full min-h-[300px] flex flex-col items-center justify-center text-center">
              <div className="font-display text-sm font-semibold mb-1">
                No score yet
              </div>
              <div className="text-xs text-[var(--ink-muted)] max-w-[180px]">
                {isEmptyLibrary
                  ? "Upload and analyze a resume to see your ATS score"
                  : "Run analysis to populate"}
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
            <VersionStack versions={versions} />
          ) : (
            <EmptyState
              icon={Layers}
              title="No versions yet"
              description={
                isEmptyLibrary
                  ? "Upload your first resume to start building versions."
                  : "Versions appear after you analyze and rewrite."
              }
              className="h-full min-h-[220px] justify-center py-8"
            />
          )}
        </div>
        <div className="lg:col-span-5">
          {activity.length > 0 ? (
            <ActivityFeed items={activity} />
          ) : (
            <EmptyState
              icon={Activity}
              title="Quiet here"
              description={
                isEmptyLibrary
                  ? "Your activity feed lights up after you upload your first resume."
                  : "Your activity feed lights up after you analyze."
              }
              className="h-full min-h-[220px] justify-center py-8"
            />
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