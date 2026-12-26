import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import type { ReactElement } from "react";

import { DarkPanel } from "./DarkPanel";
import { useAuth } from "../../context/AuthContext";

export function CTASection(): ReactElement {
  const { user } = useAuth();

  return (
    <section
      className="px-3 sm:px-6 mt-28 sm:mt-36"
      style={{ maxWidth: 1240, marginLeft: "auto", marginRight: "auto" }}
    >
      <DarkPanel className="px-6 sm:px-12 lg:px-20 py-16 sm:py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/8 border border-white/10 backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]" />
          <span className="text-[11px] tracking-wide text-white/85 uppercase font-semibold">
            Free forever for your first 3 analyses
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="font-display text-[36px] sm:text-[52px] lg:text-[64px] leading-[1.04] tracking-tight text-white mt-6 max-w-3xl mx-auto"
        >
          Stop guessing what
          <br />
          recruiters{" "}
          <span
            style={{
              backgroundImage:
                "linear-gradient(120deg, #FFFFFF 0%, #DBEAFE 50%, #BFDBFE 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
              color: "transparent",
            }}
          >
            actually see.
          </span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-white/80 text-base sm:text-lg mt-5 max-w-xl mx-auto leading-relaxed"
        >
          Upload your resume now. Get your ATS score, match it to any job,
          write a tailored cover letter, and rehearse the interview — all in
          one workspace.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Link
            to={user ? "/dashboard" : "/register"}
            className="group relative inline-flex items-center gap-2 h-12 px-6 rounded-full font-semibold text-[14px] text-[#0f172a] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)] hover:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.45)] active:scale-[0.98] transition-all"
            style={{ background: "#FFFFFF" }}
          >
            <span className="relative">
              {user ? "Open your dashboard" : "Start free ATS analysis"}
            </span>
            <ArrowRight
              size={15}
              className="relative group-hover:translate-x-0.5 transition-transform"
            />
          </Link>

          {!user && (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 h-12 px-5 rounded-full font-medium text-[14px] text-[#0f172a] bg-white border border-white/70 hover:bg-[#EFF6FF] transition-colors"
            >
              I already have an account
            </Link>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-6 inline-flex items-center gap-1.5 text-[12px] text-white/70"
        >
          <ShieldCheck size={13} className="text-[#60A5FA]" />
          No credit card · We never store your resume PDF
        </motion.div>
      </DarkPanel>
    </section>
  );
}
