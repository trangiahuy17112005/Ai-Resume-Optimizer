import { useEffect, useRef } from "react";
import type { MouseEvent, ReactElement } from "react";
import { createPortal } from "react-dom";
import { UploadCloud, X } from "lucide-react";

import { UploadDropzone } from "./UploadDropzone";
import type { Resume } from "../../services/resume";

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onUploaded: (resume: Resume, analysisError: string | null) => void;
}

// Render the upload form in a centered, scroll-locked modal.
export function UploadModal({
  open,
  onClose,
  onUploaded,
}: UploadModalProps): ReactElement | null {
  const dialogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusableElements = dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey) {
        if (activeElement === firstElement || activeElement === dialog) {
          event.preventDefault();
          lastElement.focus();
        }
        return;
      }

      if (activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    const dialog = dialogRef.current;
    if (dialog) {
      dialog.focus();
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousActiveElement) {
        previousActiveElement.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>): void {
    event.stopPropagation();
  }

  function handleDialogClick(event: MouseEvent<HTMLElement>): void {
    event.stopPropagation();
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-modal-title"
        aria-describedby="upload-modal-description"
        tabIndex={-1}
        onClick={handleDialogClick}
        className="w-full max-w-lg max-h-[calc(100vh-2rem)] overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--ink)] shadow-hover outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-strong)]">
              <UploadCloud size={18} aria-hidden="true" />
            </div>
            <div>
              <h2
                id="upload-modal-title"
                className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]"
              >
                Upload a resume
              </h2>
              <p
                id="upload-modal-description"
                className="mt-1 text-sm text-[var(--ink-muted)]"
              >
                PDF or DOCX. We extract the text and create version V1.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
          >
            <X size={17} />
          </button>
        </div>

        <div className="mt-5">
          <UploadDropzone onUploaded={onUploaded} onCancel={onClose} />
        </div>
      </section>
    </div>,
    document.body
  );
}
