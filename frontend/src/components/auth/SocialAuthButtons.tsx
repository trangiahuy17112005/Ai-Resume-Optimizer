import { useState } from "react";
import type { ReactElement } from "react";
import { Loader2 } from "lucide-react";

import { authApi } from "../../services/auth";
import type { OAuthProvider } from "../../types/auth";

interface SocialAuthButtonsProps {
  disabled?: boolean;
}

interface ProviderOption {
  provider: OAuthProvider;
  label: string;
}

const PROVIDERS: ProviderOption[] = [
  { provider: "google", label: "Continue with Google" },
  { provider: "github", label: "Continue with GitHub" },
];

function GoogleIcon(): ReactElement {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

function GitHubIcon(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-2.1c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12v3.15c0 .3.2.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

export function SocialAuthButtons({
  disabled,
}: SocialAuthButtonsProps): ReactElement {
  const [redirecting, setRedirecting] = useState<OAuthProvider | null>(null);
  const isDisabled = disabled === true || redirecting !== null;

  function handleStart(provider: OAuthProvider): void {
    if (isDisabled) {
      return;
    }

    setRedirecting(provider);
    authApi.startOAuth(provider);
  }

  return (
    <div className="mt-7">
      <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
        <span className="h-px flex-1 bg-[var(--border)]" />
        <span>or continue with</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3">
        {PROVIDERS.map((option): ReactElement => {
          const active = redirecting === option.provider;

          return (
            <button
              key={option.provider}
              type="button"
              disabled={isDisabled}
              onClick={(): void => handleStart(option.provider)}
              className="h-11 w-full rounded-2xl border border-line bg-card text-sm font-medium text-ink flex items-center justify-center gap-2.5 transition-colors hover:bg-card-secondary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)]/25 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {active ? (
                <Loader2 size={17} className="animate-spin" />
              ) : option.provider === "google" ? (
                <GoogleIcon />
              ) : (
                <GitHubIcon />
              )}
              <span>
                {active ? "Redirecting..." : option.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
