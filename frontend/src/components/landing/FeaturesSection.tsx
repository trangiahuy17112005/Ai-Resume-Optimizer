import { motion } from "framer-motion";
import {
  Activity,
  Bot,
  FileDown,
  FileText,
  Gauge,
  GitCompare,
  History,
  KeyRound,
  Layers,
  LineChart,
  Mail,
  PenLine,
  Target,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

interface Feature {
  icon: LucideIcon;
  title: string;
  desc: string;
  preview: ReactElement;
  span?: string;
}

interface SectionHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  sub?: string;
  center?: boolean;
}

const FEATURES: Feature[] = [
  {
    icon: Gauge,
    title: "ATS Score Analysis",
    desc: "Section-level scoring with the exact issues, strengths, and fixable gaps holding your resume back.",
    preview: <ScoreBarsPreview />,
    span: "lg:col-span-2",
  },
  {
    icon: FileText,
    title: "Smart Resume Parsing",
    desc: "Drop a PDF or DOCX and get structured experience, skills, and education in seconds.",
    preview: <ParsingPreview />,
  },
  {
    icon: PenLine,
    title: "AI Resume Rewrite",
    desc: "Bullets rewritten in your voice, with quantified outcomes — not generic fluff.",
    preview: <RewritePreview />,
    span: "lg:col-span-2",
  },
  {
    icon: KeyRound,
    title: "Keyword Optimization",
    desc: "Auto-matches your resume against any job description and surfaces what's missing.",
    preview: <KeywordsPreview />,
  },
  {
    icon: Layers,
    title: "Version History",
    desc: "Every iteration scored, dated, and one click away.",
    preview: <VersionsPreview />,
  },
  {
    icon: GitCompare,
    title: "Diff Comparison",
    desc: "See exactly what changed between V1 and V3 — line by line.",
    preview: <DiffPreview />,
  },
  {
    icon: FileDown,
    title: "PDF & DOCX Export",
    desc: "Download an ATS-friendly PDF or an editable Word file from any version.",
    preview: <ExportPreview />,
  },
  {
    icon: Target,
    title: "ATS Job Matching",
    desc: "Paste a job description and see your match score, matched vs. missing skills, and AI suggestions to close the gap.",
    preview: <MatchPreview />,
    span: "lg:col-span-2",
  },
  {
    icon: Mail,
    title: "Cover Letter Generator",
    desc: "Generate a tailored letter from your resume and the role, improve it with AI, then export PDF or DOCX.",
    preview: <CoverLetterPreview />,
  },
  {
    icon: Bot,
    title: "Mock Interview Prep",
    desc: "Practice technical or HR questions generated from your resume, save answers as you go, and get per-question AI feedback with an overall score.",
    preview: <InterviewPreview />,
    span: "lg:col-span-2",
  },
  {
    icon: History,
    title: "Activity History",
    desc: "Every upload, analysis, rewrite, and export in one timeline.",
    preview: <HistoryPreview />,
  },
  {
    icon: LineChart,
    title: "Insights Dashboard",
    desc: "Track score evolution, top issues, keyword coverage, and performance across every resume version.",
    preview: <ChartPreview />,
    span: "lg:col-span-2",
  },
  {
    icon: Zap,
    title: "Instant AI Analysis",
    desc: "Sub-15 second structured output powered by Gemini — score, issues, and rewrites in one pass.",
    preview: <SpeedPreview />,
  },
];

export function FeaturesSection(): ReactElement {
  return (
    <section
      id="features"
      className="relative scroll-mt-24 px-3 sm:px-6 mt-18 sm:mt-36"
      style={{ maxWidth: 1240, marginLeft: "auto", marginRight: "auto" }}
    >
      {/* Atmospheric blue glow behind the section header */}
      <div
        aria-hidden
        className="absolute -top-20 left-1/2 -translate-x-1/2 w-[900px] h-[480px] pointer-events-none -z-10"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(96,165,250,0.18) 0%, rgba(96,165,250,0.06) 35%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      <SectionHeader
        eyebrow="Full toolkit"
        title={
          <>
            From first draft to
            <br className="hidden sm:block" /> final offer,{" "}
            <span
              style={{
                backgroundImage:
                  "linear-gradient(120deg, var(--accent) 0%, var(--accent-strong) 60%, var(--accent) 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
              }}
            >
              all in one place.
            </span>
          </>
        }
        sub="Thirteen AI-powered tools across one connected workflow — score, rewrite, match, write your cover letter, and practice interviews."
      />

      <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {FEATURES.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: (index % 3) * 0.05 }}
            className={`group relative rounded-[22px] border border-[var(--border)] bg-[var(--surface)] shadow-card hover:shadow-hover transition-all duration-300 overflow-hidden ${
              feature.span ? feature.span : ""
            }`}
          >
            {/* Top-edge gradient highlight */}
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-px pointer-events-none"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(37,99,235,0.25), transparent)",
              }}
            />

            {/* Corner halo on hover */}
            <div
              aria-hidden
              className="absolute -top-24 -right-24 w-[260px] h-[260px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(96,165,250,0.28) 0%, rgba(96,165,250,0) 65%)",
                filter: "blur(20px)",
              }}
            />

            <div className="relative p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-[1.06] transition-transform duration-300 bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--border)]">
                  <feature.icon size={17} strokeWidth={2.25} />
                </div>
                <div>
                  <h3 className="font-display text-[17px] font-semibold tracking-tight text-[var(--ink)]">
                    {feature.title}
                  </h3>
                  <p className="text-[13px] text-[var(--ink-muted)] mt-1 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </div>

              <div className="mt-5">{feature.preview}</div>
            </div>

            {/* Bottom accent line on hover */}
            <div
              aria-hidden
              className="absolute inset-x-0 -bottom-px h-px opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                background:
                  "linear-gradient(90deg, transparent, var(--accent), transparent)",
              }}
            />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  sub,
  center = true,
}: SectionHeaderProps): ReactElement {
  return (
    <div className={center ? "text-center max-w-3xl mx-auto" : "max-w-3xl"}>
      {eyebrow && (
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[11px] font-semibold uppercase tracking-[0.12em]">
          {eyebrow}
        </div>
      )}
      <h2 className="font-display text-[34px] sm:text-[44px] lg:text-[52px] leading-[1.05] tracking-tight text-[var(--ink)] mt-4">
        {title}
      </h2>
      {sub && (
        <p className="text-[15px] sm:text-base text-[var(--ink-muted)] mt-4 leading-relaxed">
          {sub}
        </p>
      )}
    </div>
  );
}

/* ---------------- mini previews ---------------- */

function ScoreBarsPreview(): ReactElement {
  const bars = [
    { label: "Keywords", value: 88 },
    { label: "Format", value: 74 },
    { label: "Impact", value: 91 },
    { label: "Readability", value: 82 },
  ];

  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-end justify-between mb-3">
        <div>
          <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
            Score breakdown
          </div>
          <div className="font-display tabular text-[26px] font-semibold tracking-tight">
            86<span className="text-sm text-[var(--ink-muted)]">/100</span>
          </div>
        </div>
        <div className="text-[10px] text-[var(--accent)] bg-[var(--accent-soft)] px-2 py-0.5 rounded-full font-semibold tabular">
          +18 pts
        </div>
      </div>
      <div className="space-y-2.5">
        {bars.map((bar, index) => (
          <div key={bar.label}>
            <div className="flex justify-between text-[11px] text-[var(--ink-muted)] mb-1">
              <span>{bar.label}</span>
              <span className="tabular text-[var(--ink)] font-semibold">
                {bar.value}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${bar.value}%` }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.9,
                  delay: 0.1 + index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-strong)]"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ParsingPreview(): ReactElement {
  const sections = ["Experience", "Skills", "Education", "Projects"];

  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-center gap-2.5">
        <div className="h-9 w-9 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent-strong)] shrink-0">
          <FileText size={15} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[12px] font-semibold text-[var(--ink)] truncate">
            resume_2026.pdf
          </div>
          <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">
            Parsed in 2.4s · DOCX supported
          </div>
        </div>
        <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[9px] font-semibold shrink-0">
          <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
          Ready
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {sections.map((section) => (
          <span
            key={section}
            className="px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[10px] font-medium text-[var(--ink-muted)]"
          >
            {section}
          </span>
        ))}
      </div>
    </div>
  );
}

function RewritePreview(): ReactElement {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4 space-y-2">
      <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3">
        <div className="text-[9px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold mb-1">
          Before
        </div>
        <div className="text-[12px] text-[var(--ink-muted)] leading-snug line-through">
          Worked on backend stuff
        </div>
      </div>
      <div className="rounded-xl bg-[var(--accent-soft)] p-3">
        <div className="text-[9px] uppercase tracking-wide text-[var(--accent-strong)] font-semibold mb-1">
          After
        </div>
        <div className="text-[12px] text-[var(--ink)] leading-snug">
          Built 6 Node services handling 4.2M req/day at p99 &lt;120ms.
        </div>
      </div>
    </div>
  );
}

function KeywordsPreview(): ReactElement {
  const matched = ["React", "TypeScript", "Node.js"];
  const missing = ["GraphQL", "Docker"];

  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold mb-2">
        Job: Senior Frontend @ Stripe
      </div>
      <div className="flex flex-wrap gap-1.5 mb-2.5">
        {matched.map((keyword) => (
          <span
            key={keyword}
            className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[10px] font-semibold"
          >
            ✓ {keyword}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {missing.map((keyword) => (
          <span
            key={keyword}
            className="px-2 py-0.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger)] text-[10px] font-semibold"
          >
            + {keyword}
          </span>
        ))}
      </div>
    </div>
  );
}

function VersionsPreview(): ReactElement {
  const versions = [
    { label: "V1", score: 62 },
    { label: "V2", score: 78 },
    { label: "V3", score: 86 },
  ];

  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4 flex items-center gap-2">
      {versions.map((version, index) => (
        <div
          key={version.label}
          className={`flex-1 rounded-xl p-2.5 ${
            index === versions.length - 1
              ? "bg-[var(--accent-soft)] border border-[var(--accent)]/30"
              : "bg-[var(--surface)] border border-[var(--border)]"
          }`}
        >
          <div className="text-[9px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
            {version.label}
          </div>
          <div className="font-display tabular text-[20px] font-semibold tracking-tight mt-0.5">
            {version.score}
          </div>
        </div>
      ))}
    </div>
  );
}

function DiffPreview(): ReactElement {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-3 space-y-1 font-mono text-[11px]">
      <div className="flex gap-2 px-2 py-1 rounded-md bg-[var(--danger-soft)]">
        <span className="text-[var(--danger)] font-bold w-3">−</span>
        <span className="text-[var(--ink-muted)] line-through">
          helped team
        </span>
      </div>
      <div className="flex gap-2 px-2 py-1 rounded-md bg-[var(--accent-soft)]/60">
        <span className="text-[var(--accent)] font-bold w-3">+</span>
        <span className="text-[var(--ink)]">led 4-person frontend pod</span>
      </div>
      <div className="flex gap-2 px-2 py-1 rounded-md bg-[var(--accent-soft)]/60">
        <span className="text-[var(--accent)] font-bold w-3">+</span>
        <span className="text-[var(--ink)]">shipped 12 features in Q3</span>
      </div>
    </div>
  );
}

function ExportPreview(): ReactElement {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4 flex items-center gap-3">
      <div className="w-[72px] h-[92px] rounded-lg bg-[var(--surface)] border border-[var(--border)] shadow-card p-2 shrink-0 rotate-[-3deg]">
        <div className="h-1.5 w-9 rounded-full bg-[var(--ink)]" />
        <div className="mt-1 h-1 w-12 rounded-full bg-[var(--border)]" />
        <div className="mt-2 space-y-1">
          {[9, 12, 8, 11].map((width, index) => (
            <div
              key={index}
              className="h-0.5 rounded-full bg-[var(--border)]"
              style={{ width: `${width * 4}px` }}
            />
          ))}
        </div>
        <div className="mt-2 h-1 w-8 rounded-full bg-[var(--accent)]" />
      </div>
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] px-2.5 py-2">
          <span className="text-[10.5px] font-semibold text-[var(--ink)] truncate">
            ATS-friendly PDF
          </span>
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-strong)] shrink-0">
            PDF
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] px-2.5 py-2">
          <span className="text-[10.5px] font-semibold text-[var(--ink)] truncate">
            Editable Word file
          </span>
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-strong)] shrink-0">
            DOCX
          </span>
        </div>
        <div className="text-[10px] text-[var(--ink-muted)]">
          Same clean layout, both formats.
        </div>
      </div>
    </div>
  );
}

function MatchPreview(): ReactElement {
  const matched = ["React", "TypeScript", "Node.js", "AWS"];
  const missing = ["GraphQL", "Kubernetes"];

  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
            Senior Frontend · Stripe
          </div>
          <div className="font-display tabular text-[26px] font-semibold tracking-tight text-[var(--ink)] mt-0.5">
            86<span className="text-sm text-[var(--ink-muted)]">% match</span>
          </div>
        </div>
        <div className="h-11 w-11 rounded-full border-4 border-[var(--accent)] flex items-center justify-center text-[11px] font-bold text-[var(--accent-strong)] tabular shrink-0">
          86
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <div className="text-[9px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold mb-1.5">
            Matched
          </div>
          <div className="flex flex-wrap gap-1">
            {matched.map((keyword) => (
              <span
                key={keyword}
                className="px-1.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[9px] font-semibold"
              >
                ✓ {keyword}
              </span>
            ))}
          </div>
        </div>
        <div>
          <div className="text-[9px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold mb-1.5">
            Missing in your resume
          </div>
          <div className="flex flex-wrap gap-1">
            {missing.map((keyword) => (
              <span
                key={keyword}
                className="px-1.5 py-0.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger)] text-[9px] font-semibold"
              >
                + {keyword}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CoverLetterPreview(): ReactElement {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
          Cover letter
        </div>
        <Mail size={13} className="text-[var(--accent-strong)]" />
      </div>
      <div className="mt-2.5 flex gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5">
        <span className="flex-1 rounded-full bg-[var(--accent-soft)] px-2 py-1 text-center text-[10px] font-semibold text-[var(--accent-strong)]">
          Professional
        </span>
        <span className="flex-1 rounded-full px-2 py-1 text-center text-[10px] text-[var(--ink-muted)]">
          Formal
        </span>
        <span className="flex-1 rounded-full px-2 py-1 text-center text-[10px] text-[var(--ink-muted)]">
          Creative
        </span>
      </div>
      <div className="mt-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3">
        <div className="text-[11px] font-semibold text-[var(--ink)]">
          Dear Stripe Hiring Team,
        </div>
        <div className="mt-2 space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-[var(--border)]" />
          <div className="h-1.5 w-11/12 rounded-full bg-[var(--border)]" />
          <div className="h-1.5 w-4/5 rounded-full bg-[var(--border)]" />
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          <span className="px-1.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[9px] font-semibold">
            AI improve
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--ink-muted)] text-[9px] font-semibold">
            PDF + DOCX
          </span>
        </div>
      </div>
    </div>
  );
}

function InterviewPreview(): ReactElement {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0">
            <Bot size={14} />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-[var(--ink)]">
              Mock interview · Technical
            </div>
            <div className="text-[10px] text-[var(--ink-muted)]">
              Question 3 of 6
            </div>
          </div>
        </div>
        <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-strong)] tabular shrink-0">
          86%
        </span>
      </div>
      <div className="mt-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3">
        <div className="text-[11px] font-semibold text-[var(--ink)] leading-snug">
          “Walk me through a system you scaled under load.”
        </div>
        <div className="mt-2 space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-[var(--border)]" />
          <div className="h-1.5 w-5/6 rounded-full bg-[var(--border)]" />
          <div className="h-1.5 w-2/3 rounded-full bg-[var(--border)]" />
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <span className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[9px] font-semibold">
          Strong: concrete metrics
        </span>
        <span className="px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--ink-muted)] text-[9px] font-semibold">
          Tip: mention trade-offs
        </span>
      </div>
    </div>
  );
}

function HistoryPreview(): ReactElement {
  const items = [
    {
      icon: Gauge,
      label: "ATS analysis · V3",
      meta: "Score 86",
    },
    {
      icon: Mail,
      label: "Cover letter generated",
      meta: "Stripe · Formal",
    },
    {
      icon: Bot,
      label: "Mock interview completed",
      meta: "Technical · 86/100",
    },
  ];

  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4 space-y-2.5">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <div key={item.label} className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent-strong)] shrink-0">
              <Icon size={12} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold text-[var(--ink)] truncate">
                {item.label}
              </div>
              <div className="text-[10px] text-[var(--ink-muted)] truncate">
                {item.meta}
              </div>
            </div>
            <Activity size={11} className="text-[var(--ink-muted)] shrink-0" />
          </div>
        );
      })}
    </div>
  );
}

function ChartPreview(): ReactElement {
  const points = [42, 58, 51, 67, 74, 81, 86];
  const max = 100;
  const width = 320;
  const height = 90;
  const stepX = width / (points.length - 1);
  const path = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${index * stepX} ${
          height - (point / max) * height
        }`
    )
    .join(" ");
  const area = `${path} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-end justify-between mb-2">
        <div>
          <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
            Score over 7 iterations
          </div>
          <div className="font-display tabular text-[26px] font-semibold tracking-tight">
            86
          </div>
        </div>
        <div className="text-[10px] text-[var(--accent)] bg-[var(--accent-soft)] px-2 py-0.5 rounded-full font-semibold tabular">
          +44 since V1
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[90px]">
        <defs>
          <linearGradient id="featAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#featAreaGrad)" />
        <path
          d={path}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function SpeedPreview(): ReactElement {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-center gap-3">
        <div className="font-display tabular text-[34px] font-semibold tracking-tight text-[var(--ink)]">
          12s
        </div>
        <div className="text-[11px] text-[var(--ink-muted)] leading-snug">
          avg. analysis time
          <br />
          <span className="text-[var(--accent-strong)] font-semibold">
            Gemini · structured output
          </span>
        </div>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: "92%" }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-strong)]"
        />
      </div>
    </div>
  );
}
