import { useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, Mail } from "lucide-react";

import {
  AuthShell,
  AuthField,
  AuthPrimaryButton,
  AuthErrorBanner,
} from "../components/auth/AuthShell";
import AILogo from "../components/layout/AILogo";
import { authApi } from "../services/auth";

function messageFrom(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export default function ForgotPassword(): ReactElement {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErr("");
    setLoading(true);

    const trimmedEmail = email.trim();

    try {
      await authApi.forgotPassword({ email: trimmedEmail });
      setSubmittedEmail(trimmedEmail);
      setSent(true);
    } catch (error: unknown) {
      setErr(messageFrom(error, "Could not send the reset email. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  function useDifferentEmail(): void {
    setSent(false);
    setErr("");
    setEmail("");
    setSubmittedEmail("");
  }

  return (
    <AuthShell
      headline="Locked out? Let's get you back in."
      subhead="Request a secure reset link and choose a new password in minutes. Your resume data stays safe."
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="mb-12">
          <Link
            to="/"
            aria-label="CV Anta home"
            className="inline-flex items-center gap-2.5"
          >
            <AILogo />
            <span className="font-display text-[18px] font-semibold tracking-tight text-[var(--ink)]">
              CV Anta
            </span>
          </Link>
        </div>

        {sent ? (
          <div>
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-good-soft text-good">
              <Mail size={24} aria-hidden="true" />
            </div>
            <h1 className="font-display text-[34px] font-semibold tracking-tight text-[var(--ink)] leading-[1.05] mt-6">
              Check your email
            </h1>
            <p className="text-[var(--ink-muted)] mt-3 text-[15px] leading-relaxed">
              If an account exists for{" "}
              <span className="font-medium text-[var(--ink)]">
                {submittedEmail}
              </span>
              , we've sent a link to reset your password. The link expires in 15
              minutes and can only be used once.
            </p>

            <div className="mt-8 space-y-3">
              <AuthPrimaryButton onClick={(): void => { nav("/login"); }}>
                Back to sign in <ArrowRight size={15} />
              </AuthPrimaryButton>
              <button
                type="button"
                onClick={useDifferentEmail}
                className="w-full h-11 rounded-2xl border border-line bg-card text-sm font-medium text-ink transition-colors hover:bg-card-secondary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)]/25"
              >
                Use a different email
              </button>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="font-display text-[34px] font-semibold tracking-tight text-[var(--ink)] leading-[1.05]">
              Forgot password?
            </h1>
            <p className="text-[var(--ink-muted)] mt-2 text-[15px]">
              Enter your account email and we'll send you a secure reset link.
            </p>

            <form onSubmit={onSubmit} className="mt-9 space-y-4">
              <AuthField
                label="Email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(value: string): void => setEmail(value)}
                placeholder="you@example.com"
                icon={Mail}
              />

              <AuthErrorBanner>{err}</AuthErrorBanner>

              <div className="pt-1">
                <AuthPrimaryButton type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send reset link <ArrowRight size={15} />
                    </>
                  )}
                </AuthPrimaryButton>
              </div>
            </form>

            <div className="text-sm text-[var(--ink-muted)] text-center mt-8">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-[var(--accent)] font-semibold hover:text-[var(--accent-hover)] hover:underline"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Back to sign in
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    </AuthShell>
  );
}
