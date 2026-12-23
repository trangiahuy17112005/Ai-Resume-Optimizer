import { useEffect } from "react";
import type { MouseEvent, ReactElement } from "react";
import { Loader2, Trash2, X } from "lucide-react";

interface DeleteResumeDialogProps {
  open: boolean;
  resumeTitle: string;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteResumeDialog({
  open,
  resumeTitle,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteResumeDialogProps): ReactElement | null {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting, onClose, open]);

  if (!open) return null;

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>): void {
    event.stopPropagation();
    if (!isDeleting) onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      onClick={handleBackdropClick}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-resume-title"
        aria-describedby="delete-resume-description"
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--ink)] shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--danger-soft)] text-[var(--danger)]">
            <Trash2 size={18} aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close delete confirmation"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--ink)] disabled:pointer-events-none disabled:opacity-50"
          >
            <X size={17} />
          </button>
        </div>

        <div className="mt-4">
          <h2
            id="delete-resume-title"
            className="text-lg font-semibold tracking-tight"
          >
            Delete resume
          </h2>
          <p
            id="delete-resume-description"
            className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]"
          >
            You’re about to permanently delete{" "}
            <span className="break-words font-semibold text-[var(--ink)]">
              {resumeTitle}
            </span>
            ? This will also remove its versions and analysis history. This
            action can’t be undone.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-2)] disabled:pointer-events-none disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--danger)] px-4 text-sm font-semibold text-white transition-colors hover:brightness-95 disabled:pointer-events-none disabled:opacity-60"
          >
            {isDeleting ? (
              <Loader2 size={15} className="animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 size={15} aria-hidden="true" />
            )}
            {isDeleting ? "Deleting…" : "Delete resume"}
          </button>
        </div>
      </section>
    </div>
  );
}
