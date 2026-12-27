import { useState } from "react";
import type { MouseEvent, ReactElement } from "react";
import { ChevronRight, Loader2, Target, Trash2 } from "lucide-react";

import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { useDeleteJobMatch } from "../../hooks/useAts";
import { relativeTime } from "../../lib/utils";
import type { JobMatch } from "../../services/ats";

interface JobMatchHistoryProps {
  matches: JobMatch[];
  onSelect: (id: string) => void;
  onDeleted: (id: string) => void;
}

export function JobMatchHistory({
  matches,
  onSelect,
  onDeleted,
}: JobMatchHistoryProps): ReactElement {
  const removeMatch = useDeleteJobMatch();
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function handleDelete(
    event: MouseEvent<HTMLButtonElement>,
    id: string
  ): Promise<void> {
    event.stopPropagation();
    event.preventDefault();
    setRemovingId(id);

    try {
      await removeMatch.mutateAsync(id);
      onDeleted(id);
    } catch {
      /* surfaced via toast in the mutation hook */
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-3">
      {matches.map((match) => {
        const trimmedTitle = match.jobTitle.trim();
        const displayTitle =
          trimmedTitle.length > 0 ? trimmedTitle : "Untitled role";
        const trimmedCompany = match.companyName.trim();
        const isRemoving = removingId === match.id;
        const metaPrefix =
          trimmedCompany.length > 0 ? `${trimmedCompany} · ` : "";

        return (
          <Card
            key={match.id}
            onClick={() => onSelect(match.id)}
            className="cursor-pointer flex items-center gap-3 sm:gap-4"
          >
            <div className="hidden h-12 w-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] sm:flex items-center justify-center shrink-0">
              <Target size={18} />
            </div>

            <div className="flex-1 min-w-0">
              <div
                className="font-display text-base font-semibold truncate text-[var(--ink)]"
                title={displayTitle}
              >
                {displayTitle}
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5 truncate">
                {metaPrefix}
                {match.matchingKeywords.length} matched ·{" "}
                {match.missingKeywords.length} missing ·{" "}
                {relativeTime(match.createdAt)}
              </div>
            </div>

            <span
              className="inline-flex min-w-[64px] items-baseline justify-end gap-0.5 whitespace-nowrap shrink-0"
              title="Match score"
            >
              <span className="tabular-nums text-sm font-semibold text-emerald-600 [[data-theme=dark]_&]:text-emerald-400">
                {match.matchScore}
              </span>
              <span className="text-xs font-normal text-[var(--ink-muted)]">
                /100
              </span>
            </span>

            <Button
              type="button"
              variant="ghost"
              size="iconSm"
              disabled={removingId !== null}
              aria-label={`Delete match ${displayTitle}`}
              title="Delete"
              onClick={(event) => void handleDelete(event, match.id)}
              className="shrink-0 text-[var(--ink-muted)] hover:text-[var(--danger)]"
            >
              {isRemoving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Trash2 size={14} />
              )}
            </Button>

            <ChevronRight
              size={16}
              className="hidden sm:block text-[var(--ink-muted)] shrink-0"
            />
          </Card>
        );
      })}
    </div>
  );
}
