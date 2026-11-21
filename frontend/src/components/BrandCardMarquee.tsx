import { motion, useReducedMotion } from "framer-motion";
import {
  TrendingUp,
  Sparkles,
  AlertCircle,
  ArrowRight,
  Check,
  X,
} from "lucide-react";
import type { ReactElement, ReactNode } from "react";

/**
 * Infinite horizontal marquee of "product preview" cards.
 * Renders the card list twice and slides the row from 0% to -50%
 * so the wrap-around is invisible.
 */
export function BrandCardMarquee(): ReactElement {
  const reduceMotion = useReducedMotion();

  const cards: MarqueeCard[] = [
    { id: "ats", Component: AtsScoreCard },
    { id: "evolution", Component: ScoreEvolutionCard },
    { id: "issues", Component: TopIssuesCard },
    { id: "rewrite", Component: RewriteCard },
    { id: "keywords", Component: KeywordsCard },
    { id: "strengths", Component: StrengthsCard },
  ];

  const tilts = [-2, 1.5, -1, 2, -1.5, 1];
  const loop = [...cards, ...cards];

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
      }}
    >
      <motion.div
        className="flex w-max gap-5 py-4 pr-5"
        animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 55, repeat: Infinity, ease: "linear" }}
      >
        {loop.map((item, index) => {
          const { Component } = item;
          return (
            <div
              key={`${item.id}-${index}`}
              className="shrink-0"
              style={{
                transform: `rotate(${tilts[index % tilts.length]}deg)`,
              }}
            >
              <Component />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Reusable shell — pure white card with consistent shadow + padding
 * ───────────────────────────────────────────────────────────────────────── */
function PreviewCard({ children, width = 300 }: PreviewCardProps): ReactElement {
  return (
    <div
      className="bg-white rounded-3xl p-5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]"
      style={{ width }}
    >
      {children}
    </div>
  );
}

function Label({ children }: LabelProps): ReactElement {
  return (
    <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
      {children}
    </div>
  );
}

function Footer({ subtitle, version }: FooterProps): ReactElement {
  return (
    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <BrandMark size={24} />
        <span className="text-[11px] font-medium text-gray-700">
          {subtitle || "Resume Roaster"}
        </span>
      </div>
      {version && (
        <span className="text-[10px] text-gray-400 tabular">{version}</span>
      )}
    </div>
  );
}

function BrandMark({ size }: BrandMarkProps): ReactElement {
  return (
    <span
      className="inline-flex items-center justify-center rounded-lg"
      style={{
        width: size,
        height: size,
        background: "linear-gradient(135deg, #5B7C6A 0%, #2F4A3A 100%)",
      }}
    >
      <Sparkles
        size={size * 0.55}
        strokeWidth={2.4}
        className="text-white"
        aria-hidden="true"
      />
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Card 1 — ATS Readiness score
 * ───────────────────────────────────────────────────────────────────────── */
function AtsScoreCard(): ReactElement {
  return (
    <PreviewCard width={300}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <Label>ATS Readiness</Label>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span
              className="text-[42px] font-semibold leading-none text-gray-900"
              style={{
                fontFamily: '"Geist", "Inter", sans-serif',
                fontVariantNumeric: "tabular-nums",
                letterSpacing: "-0.02em",
              }}
            >
              82
            </span>
            <span className="text-sm text-gray-400 font-medium">/ 100</span>
          </div>
        </div>
        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold bg-[#E6EFE8] text-[#2F4A3A]">
          <TrendingUp size={10} strokeWidth={2.5} />
          +12 pts
        </div>
      </div>

      <div className="relative h-1.5 rounded-full bg-gray-100 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: "82%",
            background: "linear-gradient(90deg, #5B7C6A 0%, #2F4A3A 100%)",
          }}
        />
      </div>

      <Footer subtitle="Resume Roaster" version="V3 of 3" />
    </PreviewCard>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Card 2 — Score Evolution mini chart
 * ───────────────────────────────────────────────────────────────────────── */
function ScoreEvolutionCard(): ReactElement {
  const points = "0,48 60,36 120,24 180,12 240,4";
  const area = "0,60 0,48 60,36 120,24 180,12 240,4 240,60";
  const markers: Array<[number, number]> = [
    [0, 48],
    [60, 36],
    [120, 24],
    [180, 12],
    [240, 4],
  ];

  return (
    <PreviewCard width={300}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <Label>Score Evolution</Label>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span
              className="text-[28px] font-semibold leading-none text-gray-900"
              style={{
                fontFamily: '"Geist", "Inter", sans-serif',
                fontVariantNumeric: "tabular-nums",
                letterSpacing: "-0.02em",
              }}
            >
              +24
            </span>
            <span className="text-xs text-gray-400">pts overall</span>
          </div>
        </div>
        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold bg-[#E6EFE8] text-[#2F4A3A]">
          V1 → V3
        </div>
      </div>

      <svg
        viewBox="0 0 240 60"
        className="w-full h-[60px]"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ev-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5B7C6A" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#5B7C6A" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#ev-fill)" />
        <polyline
          points={points}
          stroke="#2F4A3A"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        {markers.map(([x, y]) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="2.5"
            fill="white"
            stroke="#2F4A3A"
            strokeWidth="1.5"
          />
        ))}
      </svg>

      <div className="flex items-center justify-between text-[10px] text-gray-400 mt-1 tabular">
        <span>58</span>
        <span>66</span>
        <span>72</span>
        <span>78</span>
        <span className="text-gray-900 font-semibold">82</span>
      </div>

      <Footer subtitle="Trend across versions" />
    </PreviewCard>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Card 3 — Top Issues
 * ───────────────────────────────────────────────────────────────────────── */
function TopIssuesCard(): ReactElement {
  const issues: Issue[] = [
    { title: "Missing quantified impact", sev: "high" },
    { title: "Generic action verbs", sev: "medium" },
    { title: "No keyword density", sev: "high" },
  ];
  const tone: SeverityTone = {
    high: "bg-[#F8E3E0] text-[#B5564E]",
    medium: "bg-[#FBF1E2] text-[#C28A3A]",
    low: "bg-gray-100 text-gray-500",
  };

  return (
    <PreviewCard width={320}>
      <div className="flex items-start justify-between mb-4">
        <Label>Critical Issues</Label>
        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold bg-[#F8E3E0] text-[#B5564E]">
          5 found
        </div>
      </div>

      <div className="space-y-2.5">
        {issues.map((issue) => (
          <div key={issue.title} className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 shrink-0">
              <AlertCircle size={13} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-medium text-gray-900 truncate">
                {issue.title}
              </div>
            </div>
            <span
              className={`text-[9px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-full ${tone[issue.sev]}`}
            >
              {issue.sev}
            </span>
          </div>
        ))}
      </div>

      <Footer subtitle="Apply fixes" />
    </PreviewCard>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Card 4 — Bullet Rewrite
 * ───────────────────────────────────────────────────────────────────────── */
function RewriteCard(): ReactElement {
  return (
    <PreviewCard width={340}>
      <div className="flex items-start justify-between mb-3">
        <Label>AI Rewrite</Label>
        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold bg-[#E6EFE8] text-[#2F4A3A]">
          <Sparkles size={10} strokeWidth={2.5} />
          Suggested
        </div>
      </div>

      <div className="space-y-2">
        <div className="rounded-2xl bg-gray-50 border border-gray-100 p-3">
          <div className="text-[9px] uppercase tracking-wide text-gray-400 mb-1 font-semibold">
            Original
          </div>
          <div className="text-[12.5px] text-gray-500 leading-snug line-through decoration-gray-300">
            Worked with the team to deliver projects.
          </div>
        </div>

        <div className="flex justify-center text-gray-300">
          <ArrowRight size={14} />
        </div>

        <div className="rounded-2xl bg-[#E6EFE8] p-3">
          <div className="text-[9px] uppercase tracking-wide text-[#2F4A3A] mb-1 font-semibold">
            Rewritten
          </div>
          <div className="text-[12.5px] text-gray-900 leading-snug">
            Led 5 engineers to ship 3 features, driving a 30% lift in monthly
            retention.
          </div>
        </div>
      </div>

      <Footer subtitle="Bullet improved" />
    </PreviewCard>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Card 5 — Keywords
 * ───────────────────────────────────────────────────────────────────────── */
function KeywordsCard(): ReactElement {
  const present = ["React", "TypeScript", "Node.js", "GraphQL", "AWS"];
  const missing = ["Kubernetes", "gRPC"];

  return (
    <PreviewCard width={320}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <Label>Keyword Match</Label>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span
              className="text-[28px] font-semibold leading-none text-gray-900"
              style={{
                fontFamily: '"Geist", "Inter", sans-serif',
                fontVariantNumeric: "tabular-nums",
                letterSpacing: "-0.02em",
              }}
            >
              24
            </span>
            <span className="text-sm text-gray-400">/ 30 matched</span>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {present.map((keyword) => (
            <span
              key={keyword}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#E6EFE8] text-[#2F4A3A]"
            >
              <Check size={9} strokeWidth={3} />
              {keyword}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {missing.map((keyword) => (
            <span
              key={keyword}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#F8E3E0] text-[#B5564E]"
            >
              <X size={9} strokeWidth={3} />
              {keyword}
            </span>
          ))}
        </div>
      </div>

      <Footer subtitle="ATS scan" />
    </PreviewCard>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Card 6 — Standout Strengths
 * ───────────────────────────────────────────────────────────────────────── */
function StrengthsCard(): ReactElement {
  const strengths = [
    "Quantified leadership impact",
    "Strong technical depth signals",
    "Clean, scannable structure",
  ];

  return (
    <PreviewCard width={310}>
      <div className="flex items-start justify-between mb-4">
        <Label>Standout Strengths</Label>
        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold bg-[#E6EFE8] text-[#2F4A3A]">
          5 total
        </div>
      </div>

      <div className="space-y-2.5">
        {strengths.map((title) => (
          <div key={title} className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-xl bg-[#E6EFE8] flex items-center justify-center text-[#2F4A3A] shrink-0">
              <Sparkles size={13} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-medium text-gray-900">
                {title}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Footer subtitle="What's working" />
    </PreviewCard>
  );
}

interface MarqueeCard {
  id: string;
  Component: () => ReactElement;
}

interface PreviewCardProps {
  children: ReactNode;
  width?: number;
}

interface LabelProps {
  children: ReactNode;
}

interface FooterProps {
  subtitle?: string;
  version?: string;
}

interface BrandMarkProps {
  size: number;
}

type Severity = "high" | "medium" | "low";

interface Issue {
  title: string;
  sev: Severity;
}

interface SeverityTone {
  high: string;
  medium: string;
  low: string;
}