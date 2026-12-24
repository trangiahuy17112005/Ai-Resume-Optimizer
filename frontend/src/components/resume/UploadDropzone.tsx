import { useState } from "react";
import type { ChangeEvent, MouseEvent, ReactElement } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useDropzone } from "react-dropzone";
import type { FileRejection } from "react-dropzone";
import { motion } from "framer-motion";
import { UploadCloud, FileText, X, Loader2 } from "lucide-react";

import { cn } from "../../lib/utils";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { resumeKeys, useUploadResume } from "../../hooks/useResumes";
import { dashboardKey } from "../../hooks/useDashboard";
import { useToast } from "../../context/UIContext";
import { resumeApi } from "../../services/resume";
import type { Resume, UploadResponse } from "../../services/resume";

interface UploadDropzoneProps {
  onUploaded?: (resume: Resume, analysisError: string | null) => void;
  onCancel?: () => void;
  compact?: boolean;
}

type UploadStage = "idle" | "uploading" | "analyzing";

const MAX_BYTES = 5 * 1024 * 1024;
const ANALYZE_TIMEOUT_MS = 90_000;
const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

// Reject when the AI analysis call exceeds the client-side timeout.
function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error("AI analysis timed out."));
    }, timeoutMs);

    promise.then(
      (value): void => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown): void => {
        window.clearTimeout(timer);
        reject(error);
      }
    );
  });
}

function isValidResumeFile(file: File | null): boolean {
  if (!file) return false;

  const hasValidType =
    file.type === "application/pdf" ||
    file.type === DOCX_MIME ||
    /\.(pdf|docx)$/i.test(file.name);

  return hasValidType && file.size > 0 && file.size <= MAX_BYTES;
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function UploadDropzone({
  onUploaded,
  onCancel,
  compact = false,
}: UploadDropzoneProps): ReactElement {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState<string>("");
  const [err, setErr] = useState<string>("");
  const [stage, setStage] = useState<UploadStage>("idle");
  const upload = useUploadResume();
  const queryClient = useQueryClient();
  const toast = useToast();
  const hasValidFile = isValidResumeFile(file);
  const isBusy = stage !== "idle" || upload.isPending;

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone(
    {
      accept: {
        "application/pdf": [".pdf"],
        [DOCX_MIME]: [".docx"],
      },
      maxFiles: 1,
      maxSize: MAX_BYTES,
      multiple: false,
      onDropAccepted: (files: File[]): void => {
        setErr("");
        setFile(files[0]);
        if (!title) setTitle(files[0].name.replace(/\.(pdf|docx)$/i, ""));
      },
      onDropRejected: (rejections: FileRejection[]): void => {
        const rejection = (rejections.length > 0 ? (rejections[0]) : (null));
        const firstError =
          (rejection && rejection.errors.length > 0 ? (rejection.errors[0]) : (null));
        const reason = (firstError ? (firstError.message) : ("File rejected"));
        setErr(reason);
      },
    }
  );

  async function submit(): Promise<void> {
    if (!file || !isValidResumeFile(file) || isBusy) return;
    setErr("");
    setStage("uploading");

    let uploadResult: UploadResponse;
    try {
      uploadResult = await upload.mutateAsync({ file, title });
    } catch (error) {
      setStage("idle");
      const message =
        (error instanceof Error ? (error.message) : ("Upload failed"));
      setErr(message);
      return;
    }

    const resume = uploadResult.resume ? uploadResult.resume : null;
    if (!resume) {
      setStage("idle");
      setErr("Upload failed");
      return;
    }

    setStage("analyzing");
    let analysisError: string | null = null;

    try {
      const data = await withTimeout(
        resumeApi.analyze(resume.id, {}),
        ANALYZE_TIMEOUT_MS
      );
      queryClient.invalidateQueries({ queryKey: resumeKeys.detail(resume.id) });
      queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
      queryClient.invalidateQueries({ queryKey: dashboardKey });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      toast.success(
        "Analysis complete",
        `ATS score ${data.analysis.atsScore} / 100`
      );
    } catch (error) {
      analysisError =
        error instanceof Error ? error.message : "AI analysis failed.";
      toast.info(
        "Uploaded, but analysis failed",
        "You can retry Analyze on the resume page."
      );
    }

    setStage("idle");
    setFile(null);
    setTitle("");
    if (onUploaded) onUploaded(resume, analysisError);
  }

  function reset(): void {
    setFile(null);
    setTitle("");
    setErr("");
  }

  function handleRemove(event: MouseEvent<HTMLButtonElement>): void {
    event.stopPropagation();
    reset();
  }

  return (
    <div className="space-y-3">
      {!file && (
        <div
          {...getRootProps()}
          className={cn(
            "rounded-3xl border border-dashed cursor-pointer transition-all duration-200 outline-none",
            (compact ? ("p-6") : ("p-10")),
            (isDragActive ? ("border-[var(--accent)] bg-[var(--accent-soft)]") : ("border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)]/40")),
            isDragReject && "border-[var(--danger)] bg-[var(--danger-soft)]"
          )}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center text-center">
            <motion.div
              animate={(isDragActive ? ({ y: -4 }) : ({ y: 0 }))}
              className={cn(
                "rounded-2xl flex items-center justify-center mb-3",
                (compact ? ("h-10 w-10") : ("h-14 w-14")),
                (isDragActive ? ("bg-[var(--accent)] text-white") : ("bg-[var(--accent-soft)] text-[var(--accent-strong)]"))
              )}
            >
              <UploadCloud size={(compact ? (18) : (22))} />
            </motion.div>
            <div
              className={cn(
                "font-display font-semibold tracking-tight",
                (compact ? ("text-sm") : ("text-base"))
              )}
            >
              {(isDragActive ? ("Drop it here") : ("Drop your resume PDF or DOCX"))}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              or click to browse · max 5 MB · PDF or DOCX only
            </div>
          </div>
        </div>
      )}

      {file && (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-strong)] shrink-0">
            <FileText size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{file.name}</div>
            <div className="text-xs text-[var(--ink-muted)]">
              {formatBytes(file.size)}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Remove selected file"
            className="h-8 w-8 rounded-full hover:bg-[var(--surface-2)] flex items-center justify-center text-[var(--ink-muted)]"
            disabled={isBusy}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {file && (
        <Input
          placeholder="Resume title (optional)"
          value={title}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setTitle(e.target.value)
          }
          disabled={isBusy}
        />
      )}

      {err && (
        <div className="text-xs text-[var(--danger)] bg-[var(--danger-soft)] rounded-xl px-3 py-2">
          {err}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            onClick={onCancel}
            variant="outline"
            size="md"
          >
            Cancel
          </Button>
        )}
        <Button
          type="button"
          onClick={submit}
          variant="accent"
          size="md"
          disabled={!hasValidFile || isBusy}
        >
          {stage === "uploading" ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Uploading &amp; parsing...
            </>
          ) : stage === "analyzing" ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Analyzing with AI...
            </>
          ) : (
            "Upload & Analyze"
          )}
        </Button>
      </div>
    </div>
  );
}
