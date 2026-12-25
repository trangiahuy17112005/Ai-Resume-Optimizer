import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { ReactElement } from "react";

import {
  Card,
  CardTitle,
  CardDescription,
} from "../ui/Card";
import { cn } from "../../lib/utils";

const RADIUS = 130;
const ARC_LENGTH = Math.PI * RADIUS;

interface MatchScoreGaugeProps {
  score: number;
  jobTitle: string;
  companyName: string;
}

interface FitMeta {
  label: string;
  className: string;
}

function getFitMeta(score: number): FitMeta {
  if (score >= 80) {
    return {
      label: "Strong match",
      className: "bg-[var(--accent-soft)] text-[var(--success)]",
    };
  }

  if (score >= 60) {
    return {
      label: "Good match",
      className: "bg-[var(--warning-soft)] text-[var(--warning)]",
    };
  }

  return {
    label: "Needs tailoring",
    className: "bg-[var(--danger-soft)] text-[var(--danger)]",
  };
}

function useCountUp(target: number, duration: number = 1100): number {
  const [value, setValue] = useState<number>(0);

  useEffect((): (() => void) => {
    const start = performance.now();
    let raf = 0;

    const tick = (now: number): void => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

export function MatchScoreGauge({
  score,
  jobTitle,
  companyName,
}: MatchScoreGaugeProps): ReactElement {
  const safeScore = Math.max(0, Math.min(100, score || 0));
  const pct = safeScore / 100;
  const dashLength = ARC_LENGTH * pct;
  const animated = useCountUp(safeScore);
  const fit = getFitMeta(safeScore);
  const trimmedTitle = jobTitle.trim();
  const displayTitle = trimmedTitle.length > 0 ? trimmedTitle : "Untitled role";
  const trimmedCompany = companyName.trim();
  const targetLabel =
    trimmedCompany.length > 0
      ? `${displayTitle} · ${trimmedCompany}`
      : displayTitle;

  return (
    <Card padding="sm">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between sm:gap-6">
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <CardTitle className="text-base">Job Match Score</CardTitle>
          <CardDescription className="mt-0.5">
            How closely this resume version aligns with the job description
          </CardDescription>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold tabular",
                fit.className
              )}
            >
              {fit.label}
            </span>
            <span
              className="text-[11px] text-[var(--ink-muted)] text-center max-w-[240px] truncate"
              title={targetLabel}
            >
              {targetLabel}
            </span>
          </div>
        </div>

        <div className="relative w-full max-w-[220px] shrink-0">
          <svg
            viewBox="0 0 300 170"
            className="w-full h-auto block"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="jobMatchGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--accent)" />
                <stop offset="100%" stopColor="var(--accent-strong)" />
              </linearGradient>
            </defs>

            <path
              d={`M 20 155 A ${RADIUS} ${RADIUS} 0 0 1 280 155`}
              fill="none"
              stroke="var(--surface-2)"
              strokeWidth="14"
              strokeLinecap="round"
            />

            <motion.path
              d={`M 20 155 A ${RADIUS} ${RADIUS} 0 0 1 280 155`}
              fill="none"
              stroke="url(#jobMatchGrad)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={ARC_LENGTH}
              initial={{ strokeDashoffset: ARC_LENGTH }}
              animate={{ strokeDashoffset: ARC_LENGTH - dashLength }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>

          <div className="absolute inset-x-0 top-[28%] flex flex-col items-center pointer-events-none">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)] font-semibold">
              Match Score
            </div>
            <div className="font-display tabular text-[40px] font-semibold tracking-tight text-emerald-600 [[data-theme=dark]_&]:text-emerald-400 leading-none mt-0.5">
              {animated}
            </div>
            <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">
              out of 100
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
