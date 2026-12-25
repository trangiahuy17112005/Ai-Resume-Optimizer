import { motion } from "framer-motion";
import { Bot, Gauge, PenLine, ShieldCheck, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactElement } from "react";

import { SectionHeader } from "./FeaturesSection";

interface Benefit {
  icon: LucideIcon;
  title: string;
  desc: string;
}

const BENEFITS: Benefit[] = [
  {
    icon: Gauge,
    title: "Scores you can act on",
    desc: "A clear ATS score with category breakdowns, exact issues, and AI rewrites you can apply in one click.",
  },
  {
    icon: ShieldCheck,
    title: "Built for real ATS parsers",
    desc: "Clean, ATS-friendly structure checked against the same rules Greenhouse, Lever, and Workday rely on.",
  },
  {
    icon: PenLine,
    title: "Rewrites that still sound like you",
    desc: "Quantified outcomes and stronger verbs grounded in your experience — never generic AI fluff.",
  },
  {
    icon: Target,
    title: "Tailored to every job",
    desc: "Paste a job description to see your match score, missing keywords, a tailored cover letter, and role-specific interview questions.",
  },
  {
    icon: Bot,
    title: "Practice before the real thing",
    desc: "Answer mock technical or HR questions and get AI feedback, scores, and tips before the actual interview.",
  },
];

export function BenefitsSection(): ReactElement {
  return (
    <section
      className="px-3 sm:px-6 mt-28 sm:mt-36"
      style={{ maxWidth: 1240, marginLeft: "auto", marginRight: "auto" }}
    >
      <SectionHeader
        eyebrow="Why CV Anta"
        title={<>The point isn't a better resume. It's a better offer.</>}
        sub="One workspace that takes you from scoring to applying to interviewing — with AI at every step."
      />

      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
        {BENEFITS.map((benefit, index) => (
          <motion.div
            key={benefit.title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
            className={`rounded-[22px] bg-[var(--surface)] border border-[var(--border)] shadow-card hover:shadow-hover transition-all p-5 sm:p-6 ${
              index === 0
                ? "lg:col-span-3"
                : index === 1
                  ? "lg:col-span-3"
                  : "lg:col-span-2"
            }`}
          >
            <div className="h-10 w-10 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center mb-4">
              <benefit.icon size={16} strokeWidth={2.25} />
            </div>
            <h3 className="font-display text-[17px] font-semibold tracking-tight text-[var(--ink)]">
              {benefit.title}
            </h3>
            <p className="text-[13px] text-[var(--ink-muted)] mt-1.5 leading-relaxed">
              {benefit.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
