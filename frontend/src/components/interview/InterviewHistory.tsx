import { useState } from "react";
import type { MouseEvent, ReactElement } from "react";
import { Bot, ChevronRight, Loader2, Trash2 } from "lucide-react";

import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { useDeleteInterview } from "../../hooks/useInterviews";
import { interviewSessionTypeLabel } from "../../lib/interview";
import { relativeTime } from "../../lib/utils";
import type { InterviewSession } from "../../services/interviews";

interface InterviewHistoryProps {
  sessions: InterviewSession[];
  onSelect: (id: string) => void;
  onDeleted: (id: string) => void;
}

export function InterviewHistory({
  sessions,
  onSelect,
  onDeleted,
}: InterviewHistoryProps): ReactElement {
  const removeInterview = useDeleteInterview();
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function handleDelete(
    event: MouseEvent<HTMLButtonElement>,
    id: string
  ): Promise<void> {
    event.stopPropagation();
    event.preventDefault();
    setRemovingId(id);

    try {
      await removeInterview.mutateAsync(id);
      onDeleted(id);
    } catch {
      /* surfaced via toast in the mutation hook */
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-3">
      {sessions.map((session) => {
        const trimmedTitle = session.jobTitle.trim();
        const displayTitle =
          trimmedTitle.length > 0 ? trimmedTitle : "Untitled role";
        const trimmedCompany = session.companyName.trim();
        const isRemoving = removingId === session.id;
        const metaPrefix =
          trimmedCompany.length > 0 ? `${trimmedCompany} · ` : "";
        const questionCount = session.questions.length;
        const isCompleted = session.status === "completed";
        const score = session.overallScore;

        return (
          <Card
            key={session.id}
            onClick={() => onSelect(session.id)}
            className="cursor-pointer flex items-center gap-3 sm:gap-4"
          >
            <div className="hidden h-12 w-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] sm:flex items-center justify-center shrink-0">
              <Bot size={18} />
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
                {interviewSessionTypeLabel(session.sessionType)} ·{" "}
                {questionCount} question{questionCount === 1 ? "" : "s"} ·{" "}
                {relativeTime(session.createdAt)}
              </div>
            </div>

            {isCompleted && score !== null ? (
              <span
                className="inline-flex min-w-[64px] items-baseline justify-end gap-0.5 whitespace-nowrap shrink-0"
                title="Overall score"
              >
                <span className="tabular-nums text-sm font-semibold text-emerald-600 [[data-theme=dark]_&]:text-emerald-400">
                  {score}
                </span>
                <span className="text-xs font-normal text-[var(--ink-muted)]">
                  /100
                </span>
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium tracking-tight bg-[var(--warning-soft)] text-[var(--warning)] shrink-0">
                {isCompleted ? "Completed" : "In progress"}
              </span>
            )}

            <Button
              type="button"
              variant="ghost"
              size="iconSm"
              disabled={removingId !== null}
              aria-label={`Delete interview ${displayTitle}`}
              title="Delete"
              onClick={(event) => void handleDelete(event, session.id)}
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
