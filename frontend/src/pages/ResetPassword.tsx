import { useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Lock } from "lucide-react";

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

export default function ResetPassword(): ReactElement {
  const [searchParams] = useSearchParams();
  const nav = useNavigate();
  const tokenParam = searchParams.get("token");
  const token = tokenParam !== null ? tokenParam.trim() : "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErr("");

    if (password.length < 8) {
      setErr("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErr("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await authApi.resetPassword({ token, newPassword: password });
      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      setErr(
        messageFrom(
          error,
          "This reset link is invalid or has expired. Request a new one and try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  const brand = (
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
  );

  let content: ReactElement;

  if (!token) {
    content = (
      <div>
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-bad-soft text-bad">
          <Lock size={24} aria-hidden="true" />
        </div>
        <h1 className="font-display text-[34px] font-semibold tracking-tight text-[var(--ink)] leading-[1.05] mt-6">
          Invalid reset link
        </h1>
        <p className="text-[var(--ink-muted)] mt-3 text-[15px] leading-relaxed">
          This password reset link is missing or malformed. Request a new link to
          continue.
        </p>
        <div className="mt-8">
          <AuthPrimaryButton
            onClick={(): void => {
              nav("/forgot-password");
            }}
          >
            Request a new link <ArrowRight size={15} />
          </AuthPrimaryButton>
        </div>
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
    );
  } else if (success) {
    content = (
      <div>
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-good-soft text-good">
          <CheckCircle2 size={26} aria-hidden="true" />
        </div>
        <h1 className="font-display text-[34px] font-semibold tracking-tight text-[var(--ink)] leading-[1.05] mt-6">
          Password updated
        </h1>
        <p className="text-[var(--ink-muted)] mt-3 text-[15px] leading-relaxed">
          Your password has been reset. For your security, all previous sessions
          have been signed out. Sign in again with your new password.
        </p>
        <div className="mt-8">
          <AuthPrimaryButton onClick={(): void => { nav("/login"); }}>
            Sign in <ArrowRight size={15} />
          </AuthPrimaryButton>
        </div>
      </div>
    );
  } else {
    content = (
      <div>
        <h1 className="font-display text-[34px] font-semibold tracking-tight text-[var(--ink)] leading-[1.05]">
          Choose a new password
        </h1>
        <p className="text-[var(--ink-muted)] mt-2 text-[15px]">
          Use at least 8 characters. You'll be asked to sign in again after.
        </p>

        <form onSubmit={onSubmit} className="mt-9 space-y-4">
          <AuthField
            label="New password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(value: string): void => setPassword(value)}
            placeholder="At least 8 characters"
            minLength={8}
            icon={Lock}
          />

          <AuthField
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(value: string): void => setConfirmPassword(value)}
            placeholder="Re-enter your password"
            minLength={8}
            icon={Lock}
          />

          <AuthErrorBanner>{err}</AuthErrorBanner>

          <div className="pt-1">
            <AuthPrimaryButton type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Updating password...
                </>
              ) : (
                <>
                  Reset password <ArrowRight size={15} />
                </>
              )}
            </AuthPrimaryButton>
          </div>
        </form>

        <div className="text-sm text-[var(--ink-muted)] text-center mt-8 flex flex-col items-center gap-2">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-[var(--accent)] font-semibold hover:text-[var(--accent-hover)] hover:underline"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to sign in
          </Link>
          <Link
            to="/forgot-password"
            className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] hover:underline"
          >
            Need a new reset link?
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AuthShell
      headline="A fresh password, a fresh start."
      subhead="Set a new password to protect your CV Anta account and keep your career documents secure."
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        {brand}
        {content}
      </motion.div>
    </AuthShell>
  );
}
