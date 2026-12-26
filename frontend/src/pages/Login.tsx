import { useEffect, useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { useNavigate, Link, Navigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Mail, Lock } from "lucide-react";

import {
  AuthShell,
  AuthField,
  AuthPrimaryButton,
  AuthErrorBanner,
} from "../components/auth/AuthShell";
import { SocialAuthButtons } from "../components/auth/SocialAuthButtons";
import AILogo from "../components/layout/AILogo";
import { useAuth } from "../context/AuthContext";
import { oauthErrorMessage } from "../lib/oauth";

interface LoginForm {
  email: string;
  password: string;
}

function messageFrom(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export default function Login(): ReactElement {
  const { login, user } = useAuth();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState<LoginForm>({ email: "", password: "" });
  const [err, setErr] = useState<string>(() =>
    oauthErrorMessage(searchParams.get("error"), searchParams.get("provider"))
  );
  const [loading, setLoading] = useState(false);
  const [oauthResetKey, setOAuthResetKey] = useState(0);

  // Reset stuck OAuth loading state when the page is restored from bfcache.
  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent): void {
      if (event.persisted) {
        setOAuthResetKey((value) => value + 1);
      }
    }

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErr("");
    setLoading(true);
    try {
      await login(form);
      nav("/dashboard");
    } catch (error: unknown) {
      setErr(messageFrom(error, "Login failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      headline="Sharpen your resume, with intelligence."
      subhead="Score against ATS, fix weak bullets, and ship a stronger version of yourself in minutes."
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

        <h1 className="font-display text-[34px] font-semibold tracking-tight text-[var(--ink)] leading-[1.05]">
          Welcome back
        </h1>
        <p className="text-[var(--ink-muted)] mt-2 text-[15px]">
          Sign in to keep sharpening your resume.
        </p>

        <form onSubmit={onSubmit} className="mt-9 space-y-4">
          <AuthField
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(value: string): void =>
              setForm({ ...form, email: value })
            }
            placeholder="you@example.com"
            icon={Mail}
          />

          <AuthField
            label="Password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(value: string): void =>
              setForm({ ...form, password: value })
            }
            placeholder="••••••••"
            icon={Lock}
            extra={
              <Link
                to="/forgot-password"
                className="text-xs text-[var(--accent)] font-semibold hover:text-[var(--accent-hover)] hover:underline"
              >
                Forgot password?
              </Link>
            }
          />

          <AuthErrorBanner>{err}</AuthErrorBanner>

          <div className="pt-1">
            <AuthPrimaryButton type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={15} />
                </>
              )}
            </AuthPrimaryButton>
          </div>
        </form>

        <SocialAuthButtons key={oauthResetKey} disabled={loading} />

        <div className="text-sm text-[var(--ink-muted)] text-center mt-8">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-[var(--accent)] font-semibold hover:text-[var(--accent-hover)] hover:underline"
          >
            Create one
          </Link>
        </div>
      </motion.div>
    </AuthShell>
  );
}