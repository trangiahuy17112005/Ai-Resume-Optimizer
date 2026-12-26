import { useEffect, useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { useNavigate, Link, Navigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, User, Mail, Lock } from "lucide-react";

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

interface RegisterForm {
  name: string;
  email: string;
  password: string;
}

function messageFrom(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export default function Register(): ReactElement {
  const { register, user } = useAuth();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
  });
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
      await register(form);
      nav("/dashboard");
    } catch (error: unknown) {
      setErr(messageFrom(error, "Registration failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      headline={
        <>
          Your resume,
          <br />
          <em style={{ fontStyle: "italic" }}>
            intelligently sharpened.
          </em>
        </>
      }
      subhead="Drop your PDF, get an ATS score, fix what's weak, and land interviews — powered by AI."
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
            <AILogo size={48} />
            <span className="font-display text-[18px] font-semibold tracking-tight text-[var(--ink)]">
              CV Anta
            </span>
          </Link>
        </div>

        <h1 className="font-display text-[34px] font-semibold tracking-tight text-[var(--ink)] leading-[1.05]">
          Get started
        </h1>
        <p className="text-[var(--ink-muted)] mt-2 text-[15px]">
          Free to start. No credit card required.
        </p>

        <form onSubmit={onSubmit} className="mt-9 space-y-4">
          <AuthField
            label="Full name"
            autoComplete="name"
            value={form.name}
            onChange={(value: string): void =>
              setForm({ ...form, name: value })
            }
            placeholder="Ada Lovelace"
            icon={User}
          />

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
            autoComplete="new-password"
            value={form.password}
            onChange={(value: string): void =>
              setForm({ ...form, password: value })
            }
            placeholder="At least 8 characters"
            minLength={8}
            icon={Lock}
          />

          <AuthErrorBanner>{err}</AuthErrorBanner>

          <div className="pt-1">
            <AuthPrimaryButton type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account <ArrowRight size={15} />
                </>
              )}
            </AuthPrimaryButton>
          </div>
        </form>

        <SocialAuthButtons key={oauthResetKey} disabled={loading} />

        <div className="text-sm text-[var(--ink-muted)] text-center mt-8">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[var(--accent)] font-semibold hover:text-[var(--accent-hover)] hover:underline"
          >
            Sign in
          </Link>
        </div>

        <p className="text-[11px] text-[var(--ink-muted)]/80 text-center mt-6 leading-relaxed">
          By creating an account you agree to our terms.
          <br />
          We never share your resume data with third parties.
        </p>
      </motion.div>
    </AuthShell>
  );
}
