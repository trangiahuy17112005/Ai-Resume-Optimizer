import { motion } from "framer-motion";
import {
  TrendingUp,
  Sparkles,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Gauge,
  GitCompare,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

import { SectionHeader } from "./FeaturesSection";

const SERIES = [42, 51, 58, 67, 74, 81, 86];

interface PreviewCardProps {
  className?: string;
  children: ReactNode;
}

interface KpiCardProps {
  className?: string;
  icon: LucideIcon;
  label: string;
  value: string;
  suffix?: string;
  delta?: string;
}

export function DashboardPreviewSection(): ReactElement {
  return (
    <section
      id="dashboard-preview"
      className="px-3 sm:px-6 mt-28 sm:mt-36"
      style={{ maxWidth: 1240, marginLeft: "auto", marginRight: "auto" }}
    >
      <SectionHeader
        eyebrow="Inside the product"
        title={<>Every metric you'd ask for. None you wouldn't.</>}
        sub="A real glimpse at the dashboard you'll be using in two minutes."
      />

      <div className="mt-12 p-4 sm:p-8 lg:p-10 rounded-[32px] bg-[var(--surface)] border border-[var(--border)] shadow-[0_30px_80px_-40px_rgba(15,23,42,0.35)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5">
          {/* KPI row */}
          <KpiCard
            className="lg:col-span-3"
            icon={Gauge}
            label="ATS Score"
            value="86"
            suffix="/100"
            delta="+18%"
          />
          <KpiCard
            className="lg:col-span-3"
            icon={GitCompare}
            label="Versions"
            value="4"
            delta="+2"
          />
          <KpiCard
            className="lg:col-span-3"
            icon={AlertCircle}
            label="Issues Fixed"
            value="11"
            delta="+7"
          />
          <KpiCard
            className="lg:col-span-3"
            icon={KeyRound}
            label="Keywords Matched"
            value="24"
            suffix="/26"
            delta="+9"
          />

          {/* Score evolution */}
          <PreviewCard className="lg:col-span-7">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="text-[11px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
                  Score Evolution
                </div>
                <div className="font-display text-base font-semibold text-[var(--ink)] mt-1">
                  V1 → V4 over 3 weeks
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-semibold tabular">
                <TrendingUp size={10} strokeWidth={2.5} />
                +44 pts
              </div>
            </div>

            <div className="flex items-baseline gap-2 mb-3">
              <div className="font-display tabular text-[44px] font-semibold tracking-tight text-[var(--ink)] leading-none">
                86
              </div>
              <div className="text-[12px] text-[var(--ink-muted)]">/ 100</div>
            </div>

            <AreaChart />
          </PreviewCard>

          {/* Score breakdown */}
          <PreviewCard className="lg:col-span-5">
            <div className="text-[11px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
              Score breakdown
            </div>
            <div className="font-display text-base font-semibold text-[var(--ink)] mt-1 mb-4">
              Where you're winning
            </div>
            {[
              { label: "Keywords", value: 88 },
              { label: "Format & ATS parsing", value: 74 },
              { label: "Impact statements", value: 91 },
              { label: "Readability", value: 82 },
              { label: "Action verbs", value: 79 },
            ].map((b, i) => (
              <div key={b.label} className="mb-3 last:mb-0">
                <div className="flex justify-between text-[11px] text-[var(--ink-muted)] mb-1">
                  <span>{b.label}</span>
                  <span className="tabular text-[var(--ink)] font-semibold">
                    {b.value}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${b.value}%` }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.9,
                      delay: 0.1 + i * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, var(--accent) 0%, #60A5FA 100%)",
                    }}
                  />
                </div>
              </div>
            ))}
          </PreviewCard>

          {/* Bullet rewrite */}
          <PreviewCard className="lg:col-span-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-[11px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
                  Bullet rewrite
                </div>
                <div className="font-display text-base font-semibold text-[var(--ink)] mt-1">
                  Apply all → new version
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-semibold">
                <Sparkles size={10} /> AI rewrite
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_24px_1fr] gap-3 items-center">
              <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3">
                <div className="text-[9px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold mb-1">
                  Original
                </div>
                <div className="text-[12.5px] text-[var(--ink-muted)] leading-snug">
                  Built dashboards for the analytics team
                </div>
              </div>
              <div className="flex justify-center text-[var(--ink-muted)]">
                <ArrowRight size={16} />
              </div>
              <div className="rounded-xl bg-[var(--accent-soft)] border border-[rgba(37,99,235,0.22)] p-3">
                <div className="text-[9px] uppercase tracking-wide text-[var(--accent)] font-semibold mb-1">
                  Rewritten
                </div>
                <div className="text-[12.5px] text-[var(--ink)] leading-snug">
                  Shipped 4 React dashboards adopted by 12k users — cut load time
                  38%.
                </div>
              </div>
            </div>
          </PreviewCard>

          {/* Issues + strengths */}
          <PreviewCard className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-[var(--danger)] mb-2">
                  <AlertCircle size={12} />
                  <span className="text-[11px] uppercase tracking-wide font-semibold">
                    Issues
                  </span>
                </div>
                {["Weak verbs", "Missing keywords", "Inconsistent dates"].map(
                  (s) => (
                    <div
                      key={s}
                      className="text-[11.5px] text-[var(--ink-muted)] py-1 border-b border-[var(--border)] last:border-0"
                    >
                      {s}
                    </div>
                  )
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[var(--accent)] mb-2">
                  <CheckCircle2 size={12} />
                  <span className="text-[11px] uppercase tracking-wide font-semibold">
                    Strengths
                  </span>
                </div>
                {["Quantified outcomes", "Clean structure", "Strong action verbs"].map(
                  (s) => (
                    <div
                      key={s}
                      className="text-[11.5px] text-[var(--ink-muted)] py-1 border-b border-[var(--border)] last:border-0"
                    >
                      {s}
                    </div>
                  )
                )}
              </div>
            </div>
          </PreviewCard>
        </div>
      </div>
    </section>
  );
}

function PreviewCard({ className = "", children }: PreviewCardProps): ReactElement {
  return (
    <div
      className={`rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-5 ${className}`}
    >
      {children}
    </div>
  );
}

function KpiCard({
  className = "",
  icon: Icon,
  label,
  value,
  suffix,
  delta,
}: KpiCardProps): ReactElement {
  return (
    <div className={`rounded-2xl p-5 border bg-[var(--bg)] border-[var(--border)] ${className}`}>
      <div className="flex items-center gap-2 mb-3">
        <div className="h-7 w-7 rounded-full flex items-center justify-center bg-[var(--accent-soft)] text-[var(--accent)]">
          <Icon size={13} />
        </div>
        <span className="text-[11px] text-[var(--ink-muted)]">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="font-display tabular text-3xl font-semibold tracking-tight text-[var(--ink)]">
          {value}
        </span>
        {suffix && (
          <span className="text-[12px] text-[var(--ink-muted)]">{suffix}</span>
        )}
      </div>
      {delta && (
        <div className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-semibold tabular">
          {delta}
        </div>
      )}
    </div>
  );
}

function AreaChart(): ReactElement {
  const w = 600;
  const h = 140;
  const stepX = w / (SERIES.length - 1);
  const path = SERIES.map(
    (p, i) => `${i === 0 ? "M" : "L"} ${i * stepX} ${h - (p / 100) * h}`
  ).join(" ");
  const area = `${path} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[140px]">
      <defs>
        <linearGradient id="dpAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={area}
        fill="url(#dpAreaGrad)"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
      />
      <motion.path
        d={path}
        fill="none"
        stroke="#2563EB"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      />
      {SERIES.map((p, i) => (
        <circle
          key={i}
          cx={i * stepX}
          cy={h - (p / 100) * h}
          r="3.5"
          fill="#FFFFFF"
          stroke="#2563EB"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}
