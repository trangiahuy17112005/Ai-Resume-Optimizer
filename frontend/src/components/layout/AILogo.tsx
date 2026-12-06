import { useId } from "react";
import { motion } from "framer-motion";
import type { ReactElement } from "react";

interface AILogoProps {
  size?: number;
}

const AILogo = ({ size = 48 }: AILogoProps): ReactElement => {
  const innerSize = size - 10;
  const iconSize = Math.round(size * 0.46);
  const uid = useId().replace(/:/g, "");
  const gradientId = `${uid}-g`;
  const sheenId = `${uid}-s`;
  const clipId = `${uid}-c`;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Soft outer halo glow — breathes */}
      <motion.div
        className="absolute -inset-1 rounded-[20px]"
        style={{
          background:
            "radial-gradient(circle, var(--accent) 0%, transparent 65%)",
          filter: "blur(10px)",
        }}
        animate={{ opacity: [0.45, 0.9, 0.45], scale: [0.85, 1.08, 0.85] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Rotating conic gradient ring (the sweep) */}
      <div className="absolute inset-0 rounded-[16px] overflow-hidden">
        <motion.div
          className="absolute -inset-1/2"
          style={{
            background:
              "conic-gradient(from 0deg, var(--accent-hover), var(--accent), var(--accent-soft), var(--accent), var(--accent-hover))",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
        />
      </div>

      {/* Inner card (creates the ring frame) */}
      <div
        className="relative rounded-[12px] bg-[var(--surface)] flex items-center justify-center overflow-hidden shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]"
        style={{ width: innerSize, height: innerSize }}
      >
        {/* Soft inner gradient backdrop */}
        <motion.div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, var(--accent-soft) 0%, transparent 70%)",
          }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Facet-lit resume document, gently bobbing */}
        <motion.div
          className="relative flex items-center justify-center"
          animate={{ scale: [1, 1.06, 1], y: [0, -1, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="4"
                y1="3"
                x2="20"
                y2="21"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="var(--color-primary)" />
                <stop offset="1" stopColor="var(--color-primary-hover)" />
              </linearGradient>

              <linearGradient id={sheenId} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#ffffff" stopOpacity="0.35" />
                <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>

              <clipPath id={clipId}>
                <path d="M6.3 3H13.7L18.7 8V18.6A2.4 2.4 0 0 1 16.3 21H6.3A2.4 2.4 0 0 1 3.9 18.6V5.4A2.4 2.4 0 0 1 6.3 3Z" />
              </clipPath>
            </defs>

            {/* Filled resume page — cut corner ready for the fold */}
            <path
              d="M6.3 3H13.7L18.7 8V18.6A2.4 2.4 0 0 1 16.3 21H6.3A2.4 2.4 0 0 1 3.9 18.6V5.4A2.4 2.4 0 0 1 6.3 3Z"
              fill={`url(#${gradientId})`}
            />

            {/* Glossy sheen — brightens like the primary button */}
            <rect
              x="0"
              y="0"
              width="24"
              height="24"
              fill={`url(#${sheenId})`}
              clipPath={`url(#${clipId})`}
            />

            {/* Folded gem facet at the corner */}
            <path
              d="M13.7 3V8H18.7Z"
              fill="var(--surface)"
              fillOpacity="0.42"
            />

            {/* Knockout resume lines */}
            <path
              d="M6.6 10.8h7.3"
              stroke="var(--surface)"
              strokeOpacity="0.95"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M6.6 13.7h7.3"
              stroke="var(--surface)"
              strokeOpacity="0.72"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M6.6 16.6h4.5"
              stroke="var(--surface)"
              strokeOpacity="0.55"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Evaluation badge — the CV is checked / scored */}
            <circle
              cx="18.4"
              cy="18"
              r="3.5"
              fill="var(--surface)"
              stroke={`url(#${gradientId})`}
              strokeWidth="1.4"
            />
            <path
              d="M16.7 18.1l1.15 1.15 2.15-2.35"
              stroke={`url(#${gradientId})`}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        {/* Inner highlight sparkle */}
        <motion.div
          className="absolute h-[3px] w-[3px] rounded-full"
          style={{
            background: "var(--accent)",
            boxShadow: "0 0 6px var(--accent)",
          }}
          animate={{
            opacity: [0, 1, 0],
            top: ["28%", "42%", "62%"],
            left: ["38%", "58%", "42%"],
          }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Tiny second sparkle, offset timing */}
        <motion.div
          className="absolute h-[2px] w-[2px] rounded-full"
          style={{
            background: "var(--accent)",
            boxShadow: "0 0 4px var(--accent)",
          }}
          animate={{
            opacity: [0, 1, 0],
            top: ["58%", "30%", "60%"],
            left: ["62%", "40%", "30%"],
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.1,
          }}
        />
      </div>
    </div>
  );
};

export default AILogo;
