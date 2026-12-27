import { useState } from "react";
import type {
  ChangeEvent,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  ChevronRight,
  Trash2,
  Layers,
  Pencil,
  Check,
  X,
  Loader2,
} from "lucide-react";

import { Card } from "../ui/Card";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { relativeTime } from "../../lib/utils";
import { DeleteResumeDialog } from "./DeleteResumeDialog";
import {
  useDeleteResume,
  useUpdateResume,
} from "../../hooks/useResumes";
import type { Resume } from "../../services/resume";

interface ResumeRowData extends Resume {
  latestVersionNumber?: number;
}

interface ResumeRowProps {
  resume: ResumeRowData;
  onDeleted?: () => void;
}

function latestAtsScore(resume: ResumeRowData): number | null {
  if (resume.latestAnalysis) {
    return resume.latestAnalysis.atsScore;
  }

  if (resume.status === "ready") {
    return resume.score;
  }

  return null;
}

export function ResumeRow({
  resume,
  onDeleted,
}: ResumeRowProps): ReactElement {
  const nav = useNavigate();
  const del = useDeleteResume();
  const update = useUpdateResume(resume.id);
  const versionCount = resume.latestVersionNumber || 1;
  const atsScore = latestAtsScore(resume);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const [titleDraft, setTitleDraft] = useState<string>(resume.title);
  const [titleError, setTitleError] = useState<string>("");

  function remove(e: MouseEvent<HTMLButtonElement>): void {
    e.stopPropagation();
    e.preventDefault();
    setIsDeleteDialogOpen(true);
  }

  function confirmRemove(): void {
    del.mutate(resume.id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        onDeleted?.();
      },
    });
  }

  function startEditing(
    e: MouseEvent<HTMLButtonElement>
  ): void {
    e.stopPropagation();
    e.preventDefault();
    setTitleDraft(resume.title);
    setTitleError("");
    setIsEditing(true);
  }

  function cancelEditing(
    e?: MouseEvent<HTMLButtonElement>
  ): void {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setTitleDraft(resume.title);
    setTitleError("");
    setIsEditing(false);
  }

  async function saveTitle(): Promise<void> {
    const trimmedTitle = titleDraft.trim();

    if (!trimmedTitle) {
      setTitleError("Title cannot be empty");
      return;
    }

    if (trimmedTitle === resume.title) {
      setTitleError("");
      setIsEditing(false);
      return;
    }

    setTitleError("");
    try {
      await update.mutateAsync({ title: trimmedTitle });
      setIsEditing(false);
    } catch {
      /* surfaced by the update mutation toast */
    }
  }

  function handleTitleKeyDown(
    e: KeyboardEvent<HTMLInputElement>
  ): void {
    e.stopPropagation();

    if (e.key === "Enter") {
      e.preventDefault();
      if (!update.isPending) void saveTitle();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelEditing();
    }
  }

  const scoreNode = atsScore != null ? (
    <span
      className="inline-flex min-w-[56px] items-baseline justify-end gap-0.5 whitespace-nowrap sm:min-w-[64px]"
      title="Latest ATS score"
    >
      <span className="tabular-nums text-sm font-semibold text-emerald-600 [[data-theme=dark]_&]:text-emerald-400">
        {atsScore}
      </span>
      <span className="text-xs font-normal text-slate-400">/100</span>
    </span>
  ) : (
    <span
      className="inline-flex min-w-[56px] justify-end whitespace-nowrap text-xs text-slate-400 sm:min-w-[64px]"
      title="Not analyzed yet"
    >
      No score
    </span>
  );

  const versionsNode = (
    <span className="inline-flex min-w-[86px] items-center justify-end gap-1 whitespace-nowrap text-[11px] font-medium text-[var(--ink-muted)]">
      <Layers size={11} className="opacity-70" />
      {versionCount} version{(versionCount > 1 ? ("s") : (""))}
    </span>
  );

  function renderDeleteButton(visibility: string): ReactElement {
    return (
      <button
        onClick={remove}
        disabled={del.isPending}
        className={`${visibility} h-9 w-9 shrink-0 rounded-full hover:bg-[var(--surface-2)] items-center justify-center text-[var(--ink-muted)] hover:text-[var(--danger)] transition-colors`}
        title="Delete"
        aria-label="Delete resume"
      >
        <Trash2 size={15} />
      </button>
    );
  }

  return (
    <Card onClick={() => nav(`/resumes/${resume.id}`)} className="cursor-pointer">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden h-12 w-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-strong)] sm:flex items-center justify-center shrink-0">
          <FileText size={18} />
        </div>

        <div className="flex-1 min-w-0">
        {isEditing ? (
          <div
            className="flex items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <Input
              value={titleDraft}
              onChange={(e: ChangeEvent<HTMLInputElement>): void => {
                e.stopPropagation();
                setTitleDraft(e.target.value);
                if (titleError) setTitleError("");
              }}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={handleTitleKeyDown}
              disabled={update.isPending}
              maxLength={120}
              aria-label="Resume title"
              className="h-8 min-w-0 max-w-[280px] px-3"
              autoFocus
            />
            <Button
              type="button"
              variant="soft"
              size="iconSm"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                if (!update.isPending) void saveTitle();
              }}
              disabled={update.isPending || titleDraft.trim().length === 0}
              aria-label="Save resume title"
              title="Save"
            >
              {update.isPending ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Check size={13} />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="iconSm"
              onClick={(e) => cancelEditing(e)}
              disabled={update.isPending}
              aria-label="Cancel editing resume title"
              title="Cancel"
            >
              <X size={13} />
            </Button>
          </div>
        ) : (
          <div
            className="font-display text-base font-semibold truncate"
            title={resume.title}
          >
            {resume.title}
          </div>
        )}
        {titleError && isEditing && (
          <div className="mt-1 text-xs text-[var(--danger)]">
            {titleError}
          </div>
        )}
          <div className="text-xs text-[var(--ink-muted)] mt-0.5">
            Updated {relativeTime(resume.updatedAt)}
          </div>
        </div>

        <div className="hidden sm:flex items-center justify-end gap-3 shrink-0">
          {scoreNode}
          {versionsNode}
        </div>

        {!isEditing && (
          <button
            onClick={startEditing}
            disabled={update.isPending}
            className="hidden sm:flex h-9 w-9 shrink-0 rounded-full hover:bg-[var(--surface-2)] items-center justify-center text-[var(--ink-muted)] hover:text-[var(--accent-strong)] transition-colors"
            title="Edit"
            aria-label="Edit resume title"
          >
            <Pencil size={15} />
          </button>
        )}

        {renderDeleteButton("hidden sm:flex")}

        <ChevronRight
          size={16}
          className="hidden sm:block shrink-0 text-[var(--ink-muted)]"
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3 sm:hidden">
        <div className="flex items-center gap-3 min-w-0">
          {scoreNode}
          {versionsNode}
        </div>
        {renderDeleteButton("flex")}
      </div>

      <DeleteResumeDialog
        open={isDeleteDialogOpen}
        resumeTitle={resume.title}
        isDeleting={del.isPending}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={confirmRemove}
      />
    </Card>
  );
}
