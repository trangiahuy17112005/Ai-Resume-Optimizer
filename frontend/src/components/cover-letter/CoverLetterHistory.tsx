import { useState } from "react";
import type { MouseEvent, ReactElement } from "react";
import { ChevronRight, Loader2, Mail, Trash2 } from "lucide-react";

import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { useDeleteCoverLetter } from "../../hooks/useCoverLetters";
import { coverLetterToneLabel } from "../../lib/coverLetter";
import { relativeTime } from "../../lib/utils";
import type { CoverLetter } from "../../services/coverLetters";

interface CoverLetterHistoryProps {
  coverLetters: CoverLetter[];
  onSelect: (id: string) => void;
  onDeleted: (id: string) => void;
}

export function CoverLetterHistory({
  coverLetters,
  onSelect,
  onDeleted,
}: CoverLetterHistoryProps): ReactElement {
  const removeCoverLetter = useDeleteCoverLetter();
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function handleDelete(
    event: MouseEvent<HTMLButtonElement>,
    id: string
  ): Promise<void> {
    event.stopPropagation();
    event.preventDefault();
    setRemovingId(id);

    try {
      await removeCoverLetter.mutateAsync(id);
      onDeleted(id);
    } catch {
      /* surfaced via toast in the mutation hook */
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-3">
      {coverLetters.map((letter) => {
        const trimmedTitle = letter.jobTitle.trim();
        const displayTitle =
          trimmedTitle.length > 0 ? trimmedTitle : "Untitled role";
        const trimmedCompany = letter.companyName.trim();
        const isRemoving = removingId === letter.id;
        const metaPrefix =
          trimmedCompany.length > 0 ? `${trimmedCompany} · ` : "";
        const highlightLabel = `${letter.keyHighlights.length} highlight${
          letter.keyHighlights.length === 1 ? "" : "s"
        }`;

        return (
          <Card
            key={letter.id}
            onClick={() => onSelect(letter.id)}
            className="cursor-pointer flex items-center gap-3 sm:gap-4"
          >
            <div className="hidden h-12 w-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] sm:flex items-center justify-center shrink-0">
              <Mail size={18} />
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
                {coverLetterToneLabel(letter.tone)} · {highlightLabel} ·{" "}
                {relativeTime(letter.updatedAt)}
              </div>
            </div>

            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium tracking-tight bg-[var(--surface-2)] text-[var(--ink-muted)] border border-[var(--border)] shrink-0">
              {coverLetterToneLabel(letter.tone)}
            </span>

            <Button
              type="button"
              variant="ghost"
              size="iconSm"
              disabled={removingId !== null}
              aria-label={`Delete cover letter ${displayTitle}`}
              title="Delete"
              onClick={(event) => void handleDelete(event, letter.id)}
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
