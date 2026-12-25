import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { ReactElement } from "react";

import { SectionHeader } from "./FeaturesSection";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is CV Anta?",
    answer:
      "CV Anta is an AI career workspace that takes you from resume to offer: ATS scoring, resume rewrites and versions, job-description matching, cover letters, and mock interviews — all connected to the same resume library.",
  },
  {
    question: "Is it free to use?",
    answer:
      "Yes — you can start free with your first analyses, and no credit card is required to create an account. Every core tool lives in the same workspace so you can explore scoring, matching, cover letters, and interview prep without switching apps.",
  },
  {
    question: "Which file formats can I upload and export?",
    answer:
      "Upload your resume as PDF or DOCX and we parse it into structured sections. Optimized resumes and cover letters can be exported as ATS-friendly PDF or editable DOCX so you can keep editing wherever you apply.",
  },
  {
    question: "How does the ATS score work?",
    answer:
      "CV Anta evaluates your resume on the things applicant tracking systems and recruiters care about — structure, keywords, formatting, action verbs, readability, and measurable impact — then breaks the score down by category with specific issues, strengths, and rewrite suggestions.",
  },
  {
    question: "Will the AI invent experience I don't have?",
    answer:
      "No. Rewrites, cover letters, and interview questions are grounded in your actual resume content and the role you are targeting. You review every suggestion, edit anything freely, and only save a new version when you are happy with it.",
  },
  {
    question: "Can I practice interviews with my own resume?",
    answer:
      "Yes. Pick a resume version and the role you are targeting, choose a technical or HR / behavioral style, and CV Anta generates a tailored question set. Answer in your own words, save drafts as you go, and finish to get an overall score plus per-question strengths, gaps, and tips.",
  },
  {
    question: "Is my data private?",
    answer:
      "Your resumes, cover letters, job matches, and interview sessions are tied to your account and only accessible when you are signed in. You can delete saved matches, cover letters, and interview sessions at any time.",
  },
];

export function FAQSection(): ReactElement {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  function handleToggle(index: number): void {
    setOpenIndex((current) => (current === index ? null : index));
  }

  return (
    <section
      id="faq"
      className="relative scroll-mt-24 px-3 sm:px-6 mt-28 sm:mt-36"
      style={{ maxWidth: 1240, marginLeft: "auto", marginRight: "auto" }}
    >
      <SectionHeader
        eyebrow="FAQ"
        title={<>Questions, answered.</>}
        sub="Everything you might want to know before uploading your first resume."
      />

      <div className="mt-12 max-w-3xl mx-auto space-y-3">
        {FAQ_ITEMS.map((item, index) => {
          const isOpen = openIndex === index;

          return (
            <motion.div
              key={item.question}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: index * 0.04 }}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-card overflow-hidden"
            >
              <button
                type="button"
                onClick={() => handleToggle(index)}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${index}`}
                className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left transition-colors hover:bg-[var(--surface-2)]/60"
              >
                <span className="text-[14.5px] sm:text-[15px] font-semibold text-[var(--ink)]">
                  {item.question}
                </span>
                <span
                  className={`h-7 w-7 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                >
                  <ChevronDown size={14} />
                </span>
              </button>

              {isOpen && (
                <motion.div
                  id={`faq-panel-${index}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-5 sm:px-6 pb-5 text-[13.5px] text-[var(--ink-muted)] leading-relaxed border-t border-[var(--border)] pt-4">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
