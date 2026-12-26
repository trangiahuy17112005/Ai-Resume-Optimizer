import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";

import AILogo from "../components/layout/AILogo";
import { useAuth } from "../context/AuthContext";

export default function AuthCallback(): ReactElement {
  const [searchParams] = useSearchParams();
  const { completeOAuth } = useAuth();
  const nav = useNavigate();
  const handledRef = useRef(false);

  useEffect(() => {
    // Guard against React StrictMode invoking effects twice in development.
    if (handledRef.current) {
      return;
    }

    handledRef.current = true;

    const codeParam = searchParams.get("code");
    const errorParam = searchParams.get("error");
    const providerParam = searchParams.get("provider");
    const providerQuery =
      providerParam === "google" || providerParam === "github"
        ? `&provider=${providerParam}`
        : "";

    if (errorParam !== null || !codeParam) {
      nav(`/login?error=oauth_failed${providerQuery}`, { replace: true });
      return;
    }

    (async (): Promise<void> => {
      try {
        await completeOAuth(codeParam);
        nav("/dashboard", { replace: true });
      } catch {
        nav(`/login?error=oauth_failed${providerQuery}`, { replace: true });
      }
    })();
  }, [completeOAuth, nav, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-page px-4">
      <div className="w-full max-w-sm rounded-[24px] border border-line bg-card p-8 text-center shadow-[var(--shadow-card)]">
        <div className="mb-5 flex justify-center">
          <AILogo size={44} />
        </div>
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
          <Loader2 size={22} className="animate-spin" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-[22px] font-semibold tracking-tight text-ink">
          Finishing sign-in
        </h1>
        <p className="mt-2 text-sm text-muted">
          Securely connecting your account. You'll be redirected in a moment.
        </p>
      </div>
    </div>
  );
}
