import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import type { ReactElement } from "react";

import { DarkPanel } from "./DarkPanel";
import { HeroDashboardPreview } from "./HeroDashboardPreview";
import { useAuth } from "../../context/AuthContext";

export function HeroSection(): ReactElement {
  const { user } = useAuth();

  return (
    <section className="relative w-full">
      <DarkPanel
        className="w-full min-h-[760px] lg:min-h-[820px]"
        radius="rounded-b-[40px] sm:rounded-b-[56px]"
      >
        <div
          className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-10 items-center px-6 sm:px-10 lg:px-16 pt-32 sm:pt-36 lg:pt-40 pb-16 lg:pb-24"
          style={{ maxWidth: 1280, marginLeft: "auto", marginRight: "auto" }}
        >
          {/* Copy */}
          <div className="text-white">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/8 border border-white/10 backdrop-blur-md"
            >
              <span className="text-[11px] tracking-wide text-white/85 uppercase font-semibold">
                Resume · ATS match · Cover letter · Mock interview
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 }}
              className="font-display text-[48px] sm:text-[64px] lg:text-[80px] leading-[0.98] tracking-tight mt-7"
            >
              Beat the ATS.
              <br />
              <span className="text-white/75">Land more</span>{" "}
              <span
                style={{
                  backgroundImage:
                    "linear-gradient(120deg, #FFFFFF 0%, #DBEAFE 55%, #BFDBFE 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  color: "transparent",
                }}
              >
                interviews.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-white/80 text-base sm:text-lg lg:text-[19px] mt-6 max-w-[540px] leading-relaxed"
            >
              Upload your resume to get an instant ATS score, rewrite weak
              bullets with AI, match any job description, generate a tailored
              cover letter, and practice interviews — all in one workspace
              built for engineers.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="flex flex-wrap items-center gap-3 mt-8"
            >
              <Link
                to={user ? "/dashboard" : "/register"}
                className="group relative inline-flex items-center gap-2 h-12 px-5 rounded-full font-bold text-[14px] text-[#0f172a] bg-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)] transition-all hover:bg-[var(--color-primary)] hover:text-white hover:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.45)] focus-visible:bg-[var(--color-primary)] focus-visible:text-white active:bg-[var(--color-primary-hover)] active:text-white active:scale-[0.98]"
              >
                <span className="relative">
                  {user ? "Open dashboard" : "Upload your resume"}
                </span>
                <ArrowRight
                  size={15}
                  className="relative group-hover:translate-x-0.5 transition-transform"
                />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 h-12 px-5 rounded-full font-semibold text-[14px] text-[#0f172a] bg-white border border-white/70 transition-colors hover:bg-[var(--color-primary)] hover:text-white hover:border-[var(--color-primary)] focus-visible:bg-[var(--color-primary)] focus-visible:text-white focus-visible:border-[var(--color-primary)] active:bg-[var(--color-primary-hover)] active:text-white active:border-[var(--color-primary-hover)]"
              >
                <Play size={13} fill="currentColor" />
                See how it works
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-8 text-[12px] text-white/70"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-[#60A5FA]" />
                No credit card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-white/30" />
                PDF &amp; DOCX import/export
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-white/30" />
                4 AI tools, one workflow
              </span>
            </motion.div>
          </div>

          {/* Visual */}
          <div className="relative">
            <HeroDashboardPreview />
          </div>
        </div>
      </DarkPanel>
    </section>
  );
}
