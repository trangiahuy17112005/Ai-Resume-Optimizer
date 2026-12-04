import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useId } from "react";
import type { ChangeEvent, ReactElement, ReactNode } from "react";

import { BrandCardMarquee } from "./BrandCardMarquee";

const NOISE_DATA_URI =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='3'/></filter><rect width='180' height='180' filter='url(%23n)' opacity='0.9'/></svg>\")";

const PANEL_BACKGROUND =
  "linear-gradient(140deg, #0f172a 0%, var(--color-primary-strong) 38%, #172554 72%, #0b1120 100%)";

const BUTTON_BACKGROUND =
  "linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 55%, var(--color-primary-strong) 100%)";

type InputType = "text" | "email" | "password";
type ButtonType = "button" | "submit";

interface AuthShellProps {
  children: ReactNode;
  headline: ReactNode;
  subhead: ReactNode;
}

interface BrandPanelProps {
  headline: ReactNode;
  subhead: ReactNode;
}

interface AuthFieldProps {
  label: string;
  id?: string;
  type?: InputType;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  extra?: ReactNode;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  icon?: LucideIcon;
}

interface AuthPrimaryButtonProps {
  children: ReactNode;
  disabled?: boolean;
  type?: ButtonType;
  onClick?: () => void;
}

interface AuthErrorBannerProps {
  children?: ReactNode;
}

export function AuthShell({
  children,
  headline,
  subhead,
}: AuthShellProps): ReactElement {

  return (
    <div className="min-h-screen flex bg-page p-3 sm:p-4 gap-0 lg:gap-4">
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>

      <BrandPanel headline={headline} subhead={subhead} />
    </div>
  );
}

function BrandPanel({ headline, subhead }: BrandPanelProps): ReactElement {
  const reduceMotion = useReducedMotion();

  return (
    <div
      data-theme="dark"
      className="hidden lg:block flex-1 relative rounded-[28px] overflow-hidden isolate"
    >
      <div
        className="absolute inset-0"
        style={{ background: PANEL_BACKGROUND }}
      />

      <motion.div
        className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(96,165,250,0.45) 0%, transparent 70%)",
          opacity: 0.6,
        }}
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, 40, 0],
                y: [0, 25, 0],
                opacity: [0.45, 0.75, 0.45],
              }
        }
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-40 -left-32 w-[460px] h-[460px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(37,99,235,0.55) 0%, transparent 70%)",
          opacity: 0.55,
        }}
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, -30, 0],
                y: [0, -40, 0],
                opacity: [0.4, 0.7, 0.4],
              }
        }
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute inset-y-0 -left-1/3 w-[160%] pointer-events-none"
        style={{
          background:
            "linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.07) 50%, transparent 60%)",
        }}
        animate={reduceMotion ? undefined : { x: ["-25%", "25%"] }}
        transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
      />

      <div
        className="absolute inset-0 opacity-[0.06] mix-blend-overlay pointer-events-none"
        style={{ backgroundImage: NOISE_DATA_URI }}
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow:
            "inset 0 0 120px 20px color-mix(in srgb, #000 35%, transparent)",
        }}
      />

      <div className="relative z-10 h-full flex flex-col justify-between pt-10 xl:pt-16">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="px-10 xl:px-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/8 border border-white/10 backdrop-blur-md">
            <Sparkles size={12} className="text-white/80" aria-hidden="true" />
            <span className="text-[11px] tracking-wide text-white/80 uppercase font-semibold">
              AI Resume Roaster
            </span>
          </div>

          <h2
            className="font-serif text-[44px] xl:text-[60px] leading-[1.02] text-white mt-8 max-w-[540px]"
            style={{
              fontStyle: "italic",
              fontWeight: 500,
              letterSpacing: "-0.01em",
            }}
          >
            {headline}
          </h2>

          <p className="text-white/65 text-base xl:text-lg mt-6 max-w-md leading-relaxed">
            {subhead}
          </p>
        </motion.div>

        <div className="pb-8 xl:pb-0">
          <BrandCardMarquee />
        </div>
      </div>
    </div>
  );
}

export function AuthField({
  label,
  id,
  type = "text",
  value,
  onChange,
  placeholder,
  extra,
  autoComplete,
  required = true,
  minLength,
  icon: Icon,
}: AuthFieldProps): ReactElement {
  const generatedId = useId();
  const inputId = id ? id : generatedId;

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
        </label>
        {extra}
      </div>
      <div className="relative">
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={(event: ChangeEvent<HTMLInputElement>): void =>
            onChange(event.target.value)
          }
          placeholder={placeholder ? placeholder : " "}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          className={`peer w-full h-12 ${
            Icon ? "pl-11 pr-4" : "px-4"
          } rounded-2xl border border-line bg-card text-[15px] text-ink placeholder:text-muted/60 outline-none transition-all duration-200 focus:border-[var(--accent)]/60 focus:ring-4 focus:ring-[var(--accent)]/20`}
        />
        {Icon && (
          <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted/55 peer-focus:text-[var(--accent-strong)] peer-[:not(:placeholder-shown)]:text-[var(--accent-strong)] transition-colors">
            <Icon size={16} strokeWidth={2} aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}

export function AuthPrimaryButton({
  children,
  disabled,
  type = "button",
  onClick,
}: AuthPrimaryButtonProps): ReactElement {

  return (
    <motion.button
      whileTap={{ scale: 0.985 }}
      disabled={disabled}
      type={type}
      onClick={onClick}
      className="relative w-full h-12 rounded-2xl text-white font-semibold text-[15px] flex items-center justify-center gap-2 overflow-hidden shadow-[0_8px_24px_-8px_rgba(37,99,235,0.55)] transition-all duration-200 hover:shadow-[0_12px_28px_-8px_rgba(37,99,235,0.7)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)]/60 disabled:opacity-60 disabled:cursor-not-allowed"
      style={{ background: BUTTON_BACKGROUND }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.18) 0%, transparent 50%)",
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}

export function AuthErrorBanner({
  children,
}: AuthErrorBannerProps): ReactElement | null {
  if (!children) return null;

  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-xs text-bad bg-bad-soft rounded-2xl px-4 py-2.5 leading-snug"
    >
      {children}
    </motion.div>
  );
}
