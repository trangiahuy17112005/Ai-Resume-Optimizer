import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Bot, Check, Mail, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactElement } from "react";

import { SectionHeader } from "./FeaturesSection";

interface SuiteTool {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  desc: string;
  bullets: string[];
  cta: string;
  to: string;
  preview: ReactElement;
}

const TOOLS: SuiteTool[] = [
  {
    icon: Target,
    eyebrow: "ATS Job Matching",
    title: "Know your match before you apply",
    desc: "Paste any job description and see how your resume stacks up — before a recruiter does.",
    bullets: [
      "Instant match score and keyword gap",
      "Matched vs. missing skills breakdown",
      "AI suggestions to tailor your resume",
      "Saved match history you can revisit",
    ],
    cta: "Try ATS Match",
    to: "/ats-match",
    preview: <MatchMiniPreview />,
  },
  {
    icon: Mail,
    eyebrow: "Cover Letter",
    title: "A tailored letter in seconds",
    desc: "Turn your resume and the role into a personal, job-specific cover letter — then polish it with AI.",
    bullets: [
      "Generated from your resume + job details",
      "Professional, formal, or creative tone",
      "One-click AI improve with key highlights",
      "Edit freely, then export PDF or DOCX",
    ],
    cta: "Generate a cover letter",
    to: "/cover-letters",
    preview: <CoverLetterMiniPreview />,
  },
  {
    icon: Bot,
    eyebrow: "Mock Interview",
    title: "Practice until it feels natural",
    desc: "Rehearse with AI-generated questions tailored to your resume and the role you're targeting.",
    bullets: [
      "Technical or HR / behavioral question sets",
      "Questions built from your chosen resume version",
      "Draft and save answers as you go",
      "AI feedback, score, and progress stats",
    ],
    cta: "Start a mock interview",
    to: "/interview",
    preview: <InterviewMiniPreview />,
  },
];

export function SuiteSection(): ReactElement {
  return (
    <section
      id="suite"
      className="relative scroll-mt-24 px-3 sm:px-6 mt-28 sm:mt-36"
      style={{ maxWidth: 1240, marginLeft: "auto", marginRight: "auto" }}
    >
      <SectionHeader
        eyebrow="AI career suite"
        title={
          <>
            More than a resume checker.
            <br className="hidden sm:block" /> Your whole{" "}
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
              application workflow.
            </span>
          </>
        }
        sub="Resume, job match, cover letter, and interview prep share the same account, resume versions, and insights — so you never start from scratch."
      />

      <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {TOOLS.map((tool, index) => (
          <motion.article
            key={tool.eyebrow}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55, delay: index * 0.08 }}
            className="group relative flex flex-col rounded-[28px] bg-[var(--surface)] border border-[var(--border)] shadow-card hover:shadow-hover transition-all duration-300 p-6 sm:p-7 overflow-hidden"
          >
            <div
              aria-hidden
              className="absolute -top-24 -right-24 w-[240px] h-[240px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(96,165,250,0.26) 0%, rgba(96,165,250,0) 65%)",
                filter: "blur(20px)",
              }}
            />

            <div className="relative flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <tool.icon size={19} strokeWidth={2.2} />
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-strong)]">
                {tool.eyebrow}
              </div>
            </div>

            <h3 className="relative font-display text-[22px] sm:text-[24px] font-semibold tracking-tight text-[var(--ink)] mt-5 leading-tight">
              {tool.title}
            </h3>
            <p className="relative text-[13.5px] text-[var(--ink-muted)] mt-2.5 leading-relaxed">
              {tool.desc}
            </p>

            <div className="relative mt-5">{tool.preview}</div>

            <ul className="relative mt-5 space-y-2 flex-1">
              {tool.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2 text-[13px] text-[var(--ink-muted)] leading-snug"
                >
                  <span className="mt-0.5 h-4 w-4 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0">
                    <Check size={10} strokeWidth={3} />
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <Link
              to={tool.to}
              className="relative mt-6 inline-flex items-center justify-between gap-2 h-11 px-4 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[13px] font-semibold hover:bg-[var(--color-primary)] hover:text-white transition-colors"
            >
              {tool.cta}
              <ArrowRight
                size={14}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </Link>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

function MatchMiniPreview(): ReactElement {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
            Resume vs. job description
          </div>
          <div className="font-display tabular text-[24px] font-semibold tracking-tight text-[var(--ink)] mt-0.5">
            86<span className="text-[13px] text-[var(--ink-muted)]">% match</span>
          </div>
        </div>
        <div className="inline-flex items-center h-7 px-2.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[10px] font-semibold">
          Strong fit
        </div>
      </div>
      <div className="mt-3 h-2 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: "86%" }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-strong)]"
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {["React", "TypeScript", "Node.js"].map((keyword) => (
          <span
            key={keyword}
            className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[10px] font-semibold"
          >
            ✓ {keyword}
          </span>
        ))}
        <span className="px-2 py-0.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger)] text-[10px] font-semibold">
          + GraphQL
        </span>
      </div>
    </div>
  );
}

function CoverLetterMiniPreview(): ReactElement {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
          Tone
        </div>
        <div className="inline-flex items-center gap-1.5 text-[10px] text-[var(--ink-muted)]">
          <span className="px-1.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] font-semibold">
            Professional
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--border)] font-semibold">
            Formal
          </span>
        </div>
      </div>
      <div className="mt-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3">
        <div className="text-[11px] font-semibold text-[var(--ink)]">
          Dear Hiring Team,
        </div>
        <div className="mt-2 space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-[var(--border)]" />
          <div className="h-1.5 w-11/12 rounded-full bg-[var(--border)]" />
          <div className="h-1.5 w-3/4 rounded-full bg-[var(--border)]" />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[9px] font-semibold text-[var(--accent-strong)] bg-[var(--accent-soft)] px-1.5 py-0.5 rounded-full">
            Key highlights
          </span>
          <span className="text-[9px] font-semibold text-[var(--ink-muted)]">
            PDF · DOCX
          </span>
        </div>
      </div>
    </div>
  );
}

function InterviewMiniPreview(): ReactElement {
  return (
    <div className="rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] font-semibold">
          Question 3 of 6
        </div>
        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[10px] font-semibold">
          <Bot size={10} />
          AI feedback
        </div>
      </div>
      <div className="mt-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3">
        <div className="text-[11px] font-semibold text-[var(--ink)] leading-snug">
          “Tell me about a project where you had to trade speed for quality.”
        </div>
        <div className="mt-2 space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-[var(--border)]" />
          <div className="h-1.5 w-5/6 rounded-full bg-[var(--border)]" />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-[10px] font-semibold text-[var(--ink-muted)]">
          Overall score
        </span>
        <span className="font-display tabular text-[18px] font-semibold text-[var(--accent-strong)] leading-none">
          86<span className="text-[11px] text-[var(--ink-muted)]">/100</span>
        </span>
      </div>
    </div>
  );
}
