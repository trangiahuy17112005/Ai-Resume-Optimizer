import { useState, useMemo } from "react";
import type { ReactElement } from "react";
import { ArrowRight, Loader2, Wand2, Info } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/Card";
import { Button } from "../ui/Button";
import { Checkbox } from "../ui/Checkbox";
import { cn } from "../../lib/utils";

interface GradientNumberProps {
  value: string | number;
  size?: number;
}

interface RewriteItem {
  id: string;
  section?: string;
  original: string;
  rewritten: string;
  rationale?: string;
}

interface BulletRewritesProps {
  rewrites: RewriteItem[];
  onApply?: (ids: string[]) => void;
  isApplying?: boolean;
  canApply?: boolean;
  disabledReason?: string;
  error?: string;
}

function GradientNumber({
  value,
  size = 32,
}: GradientNumberProps): ReactElement {
  return (
    <span
      className="font-display tabular-nums font-semibold leading-none tracking-tight"
      style={{
        fontSize: size,
        backgroundImage:
          "linear-gradient(135deg, #B6CFC0 0%, var(--accent) 45%, var(--accent-strong) 100%)",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextFillColor: "transparent",
      }}
    >
      {value}
    </span>
  );
}

export function BulletRewrites({
  rewrites,
  onApply,
  isApplying = false,
  canApply = true,
  disabledReason,
  error,
}: BulletRewritesProps): ReactElement {
  const ids = useMemo(
    (): string[] => rewrites.map((rewrite) => rewrite.id),
    [rewrites]
  );
  const [selected, setSelected] = useState<Set<string>>(() => new Set(ids));

  const allSelected = selected.size === ids.length && ids.length > 0;
  const someSelected = selected.size > 0;
  const isDisabled = !canApply || isApplying;

  function toggle(id: string): void {
    if (isDisabled) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll(): void {
    if (isDisabled) return;
    setSelected(allSelected ? new Set() : new Set(ids));
  }

  function applySelected(): void {
    if (isDisabled) return;
    if (onApply) onApply(Array.from(selected));
  }

  function applyAll(): void {
    if (isDisabled) return;
    if (onApply) onApply([]);
  }

  if (rewrites.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-base">Suggested Rewrites</CardTitle>
            <CardDescription className="mt-1">
              No rewrites suggested.
            </CardDescription>
          </div>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="!mb-3">
        <div>
          <CardTitle className="text-base">Suggested Rewrites</CardTitle>
          <CardDescription className="mt-1">
            Pick the ones you want — applying creates a new version.
          </CardDescription>
        </div>
      </CardHeader>

      <div
        className="relative rounded-2xl border border-[var(--border)] p-5 mb-5 overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, var(--accent-soft) 0%, var(--surface-2) 70%, var(--surface) 100%)",
        }}
      >
        <svg
          className="absolute -top-8 -right-8 pointer-events-none opacity-50"
          width="160"
          height="160"
          viewBox="0 0 160 160"
          aria-hidden
        >
          <circle
            cx="80"
            cy="80"
            r="68"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.3"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          <circle
            cx="80"
            cy="80"
            r="48"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
        </svg>

        <div className="relative flex items-end justify-between gap-6 flex-wrap">
          <div className="flex items-end gap-8">
            <div>
              <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--ink-muted)]">
                AI rewrites
              </div>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <GradientNumber value={rewrites.length} size={44} />
                <span className="text-[11px] text-[var(--ink-muted)] ml-1">
                  ready
                </span>
              </div>
            </div>
            <div className="h-10 w-px bg-[var(--border)]" />
            <div>
              <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--ink-muted)]">
                Selected
              </div>
              <div className="flex items-baseline gap-1 mt-1.5">
                <span className="font-display tabular-nums text-[26px] font-semibold leading-none tracking-tight text-[var(--ink)]">
                  {selected.size}
                </span>
                <span className="text-[var(--ink-muted)] text-sm tabular-nums">
                  / {rewrites.length}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleAll}
                disabled={isDisabled}
              >
                {allSelected ? "Clear all" : "Select all"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={applySelected}
                disabled={!someSelected || isDisabled}
              >
                {isApplying && <Loader2 size={13} className="animate-spin" />}
                Apply selected
              </Button>
              <div
                className={cn(
                  "rounded-full p-[1.5px]",
                  isDisabled ? "opacity-60" : ""
                )}
                style={{
                  background:
                    "linear-gradient(135deg, #B6CFC0 0%, var(--accent) 45%, var(--accent-strong) 100%)",
                }}
              >
                <Button
                  variant="accent"
                  size="sm"
                  onClick={applyAll}
                  disabled={isDisabled}
                  className="!rounded-full"
                >
                  <Wand2 size={13} />
                  Apply all → new version
                </Button>
              </div>
            </div>
            {!canApply && disabledReason && (
              <p className="text-[11px] text-[var(--ink-muted)]">
                {disabledReason}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {rewrites.map((rewrite, index) => {
          const isSelected = selected.has(rewrite.id);
          return (
            <div
              key={rewrite.id}
              className={cn(
                "group relative rounded-2xl border p-5 transition-all",
                (isSelected ? ("border-[var(--accent)]/45 bg-[var(--accent-soft)]/35 shadow-card") : ("border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)]/60"))
              )}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 flex items-center justify-center">
                    <GradientNumber
                      value={String(index + 1).padStart(2, "0")}
                      size={22}
                    />
                  </div>
                  {rewrite.section && (
                    <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[11px] font-semibold capitalize">
                      {rewrite.section}
                    </span>
                  )}
                </div>
                <label
                  className={cn(
                    "flex items-center gap-2 select-none",
                    isDisabled ? "cursor-not-allowed opacity-70" : "cursor-pointer"
                  )}
                >
                  <span
                    className={cn(
                      "text-[11px] font-medium transition-colors",
                      isSelected
                        ? "text-[var(--accent-strong)]"
                        : "text-[var(--ink-muted)]"
                    )}
                  >
                    {isSelected ? "Will apply" : "Skip"}
                  </span>
                  <Checkbox
                    checked={isSelected}
                    disabled={isDisabled}
                    onChange={() => toggle(rewrite.id)}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_36px_1fr] gap-3 items-stretch">
                <div className="relative rounded-xl bg-[var(--surface-2)]/70 p-4 border border-[var(--border)]">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink-muted)]/50" />
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--ink-muted)]">
                      Original
                    </div>
                  </div>
                  <div className="text-[13.5px] text-[var(--ink-muted)] leading-relaxed line-through decoration-[var(--ink-muted)]/30">
                    {rewrite.original}
                  </div>
                </div>

                <div className="flex items-center justify-center py-2 md:py-0">
                  <div
                    className="h-9 w-9 rounded-full flex items-center justify-center text-white shadow-card"
                    style={{
                      background:
                        "linear-gradient(135deg, var(--accent) 0%, var(--accent-strong) 100%)",
                    }}
                  >
                    <ArrowRight size={14} strokeWidth={2.5} />
                  </div>
                </div>

                <div
                  className="relative rounded-xl p-4 border"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--accent-soft) 0%, var(--surface) 100%)",
                    borderColor:
                      "color-mix(in srgb, var(--accent) 30%, transparent)",
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-strong)]" />
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--accent-strong)]">
                      Rewritten
                    </div>
                  </div>
                  <div className="text-[13.5px] text-[var(--ink)] leading-relaxed font-medium">
                    {rewrite.rewritten}
                  </div>
                </div>
              </div>

              {rewrite.rationale && (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--border)] px-3 py-2.5">
                  <span className="h-5 w-5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-strong)] flex items-center justify-center shrink-0 mt-0.5">
                    <Info size={10} strokeWidth={2.5} />
                  </span>
                  <div className="text-[12px] text-[var(--ink-muted)] leading-relaxed">
                    <span className="font-semibold text-[var(--ink)]">
                      Why this works ·{" "}
                    </span>
                    {rewrite.rationale}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mt-4 text-xs text-[var(--danger)] bg-[var(--danger-soft)] rounded-xl px-3 py-2">
          {error}
        </div>
      )}
    </Card>
  );
}
