import { motion } from "framer-motion";
import { Star } from "lucide-react";
import type { ReactElement } from "react";

import { SectionHeader } from "./FeaturesSection";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  initials: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I'd been ghosted by 40+ companies. Ran my resume through CV Anta, fixed 6 issues, and the match score finally started lining up with roles I actually wanted.",
    name: "Priya Raman",
    role: "Senior Frontend Engineer",
    company: "Stripe",
    initials: "PR",
  },
  {
    quote:
      "The rewrites actually sound like me. No 'leveraged' or 'spearheaded' garbage. My ATS score jumped from 58 to 89 in one afternoon.",
    name: "Marcus Chen",
    role: "Backend Engineer",
    company: "Vercel",
    initials: "MC",
  },
  {
    quote:
      "As a new grad, I had no idea recruiters were filtering me out before a human saw the resume. The mock interview feedback was the confidence boost I needed.",
    name: "Sofia Ruiz",
    role: "CS Senior, UIUC",
    company: "intern @ Linear",
    initials: "SR",
  },
  {
    quote:
      "I wish this existed when I switched from full-stack to ML. Pasting the job description into ATS Match showed me exactly which keywords were missing.",
    name: "Daniel Park",
    role: "ML Engineer",
    company: "Anthropic",
    initials: "DP",
  },
  {
    quote:
      "The diff view is what sold me — I could see exactly what changed and why. And generating a cover letter from the same version took two minutes.",
    name: "Aisha Hassan",
    role: "Product Designer",
    company: "Figma",
    initials: "AH",
  },
  {
    quote:
      "Used it the night before applying to FAANG: matched my resume, polished the cover letter, and ran a mock interview. Got my first response in 36 hours.",
    name: "Jordan Blake",
    role: "Full-Stack Developer",
    company: "freelance",
    initials: "JB",
  },
];

export function TestimonialsSection(): ReactElement {
  return (
    <section
      id="testimonials"
      className="scroll-mt-24 px-3 sm:px-6 mt-28 sm:mt-36"
      style={{ maxWidth: 1240, marginLeft: "auto", marginRight: "auto" }}
    >
      <SectionHeader
        eyebrow="Testimonials"
        title={<>Loved by candidates who stopped guessing.</>}
        sub="From new grads sweating their first SWE role to senior ICs switching domains."
      />

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {TESTIMONIALS.map((testimonial, index) => (
          <motion.div
            key={testimonial.name}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: (index % 3) * 0.05 }}
            className="rounded-[22px] bg-[var(--surface)] border border-[var(--border)] shadow-card hover:shadow-hover transition-all p-5 sm:p-6 flex flex-col"
          >
            <div className="flex gap-0.5 text-[var(--accent)] mb-3">
              {Array.from({ length: 5 }).map((_, key) => (
                <Star key={key} size={13} fill="currentColor" strokeWidth={0} />
              ))}
            </div>
            <p className="text-[14px] text-[var(--ink)] leading-relaxed flex-1">
              "{testimonial.quote}"
            </p>
            <div className="flex items-center gap-3 mt-5 pt-4 border-t border-[var(--border)]">
              <div className="h-9 w-9 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center font-display text-[12px] font-semibold tabular">
                {testimonial.initials}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[var(--ink)] truncate">
                  {testimonial.name}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)] truncate">
                  {testimonial.role} · {testimonial.company}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
