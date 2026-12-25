import { useMemo, useState } from "react";
import type {
  ChangeEvent,
  FormEvent,
  ReactElement,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, FileText, Loader2, Mail } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { OptionCardGroup } from "../ui/OptionCardGroup";
import { Skeleton } from "../ui/Skeleton";
import { useCreateCoverLetter } from "../../hooks/useCoverLetters";
import { useResume, useResumesList } from "../../hooks/useResumes";
import { COVER_LETTER_TONES } from "../../lib/coverLetter";
import { cn } from "../../lib/utils";
import type { CoverLetter, CoverLetterTone } from "../../services/coverLetters";
import type { Resume, ResumeVersion } from "../../services/resume";

interface CoverLetterFormProps {
  onCreated: (coverLetter: CoverLetter) => void;
}

interface FieldLabelProps {
  children: ReactNode;
}

interface SelectControlProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: ReactNode;
}

function FieldLabel({ children }: FieldLabelProps): ReactElement {
  return (
    <label className="text-xs font-medium text-[var(--ink-muted)] mb-1 block">
      {children}
    </label>
  );
}

function SelectControl({
  children,
  className,
  ...props
}: SelectControlProps): ReactElement {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-10 w-full appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] pl-4 pr-9 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/15 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
      />
    </div>
  );
}

export function CoverLetterForm({
  onCreated,
}: CoverLetterFormProps): ReactElement {
  const nav = useNavigate();
  const {
    data: resumePage,
    isLoading: resumesLoading,
    error: resumesError,
  } = useResumesList(1, 50);
  const resumes = useMemo(
    (): Resume[] => (resumePage ? resumePage.resumes : []),
    [resumePage]
  );

  const [resumeId, setResumeId] = useState<string>("");
  const [versionId, setVersionId] = useState<string>("");
  const [jobTitle, setJobTitle] = useState<string>("");
  const [companyName, setCompanyName] = useState<string>("");
  const [jobDescription, setJobDescription] = useState<string>("");
  const [tone, setTone] = useState<CoverLetterTone>("professional");
  const [formError, setFormError] = useState<string>("");

  const createCoverLetter = useCreateCoverLetter();
  const effectiveResumeId = useMemo((): string => {
    if (resumeId && resumes.some((resume) => resume.id === resumeId)) {
      return resumeId;
    }

    return resumes.length > 0 ? resumes[0].id : "";
  }, [resumeId, resumes]);
  const detailQuery = useResume(
    effectiveResumeId ? effectiveResumeId : undefined
  );
  const detail = detailQuery.data;
  const versions = useMemo(
    (): ResumeVersion[] => (detail && detail.versions ? detail.versions : []),
    [detail]
  );

  const effectiveVersionId = useMemo((): string => {
    if (versionId && versions.some((version) => version.id === versionId)) {
      return versionId;
    }

    if (detail && detail.currentVersionId) {
      return detail.currentVersionId;
    }

    return versions.length > 0 ? versions[versions.length - 1].id : "";
  }, [versionId, versions, detail]);

  const queryError = resumesError
    ? resumesError.message
    : detailQuery.error
      ? detailQuery.error.message
      : "";
  const mutationError = createCoverLetter.error
    ? createCoverLetter.error.message
    : "";
  const visibleError = formError
    ? formError
    : mutationError
      ? mutationError
      : queryError;
  const trimmedDescription = jobDescription.trim();
  const trimmedTitle = jobTitle.trim();
  const trimmedCompany = companyName.trim();

  function handleResumeChange(event: ChangeEvent<HTMLSelectElement>): void {
    setResumeId(event.target.value);
    setVersionId("");
    setFormError("");
  }

  function handleVersionChange(event: ChangeEvent<HTMLSelectElement>): void {
    setVersionId(event.target.value);
    setFormError("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ): Promise<void> {
    event.preventDefault();

    if (!effectiveResumeId) {
      setFormError("Choose a resume to tailor from.");
      return;
    }

    if (versions.length === 0) {
      setFormError("This resume does not have a version yet.");
      return;
    }

    if (trimmedTitle.length === 0) {
      setFormError("Job title is required.");
      return;
    }

    if (trimmedCompany.length === 0) {
      setFormError("Company name is required.");
      return;
    }

    if (trimmedDescription.length > 20000) {
      setFormError("Job description must be 20,000 characters or less.");
      return;
    }

    setFormError("");

    try {
      const response = await createCoverLetter.mutateAsync({
        resumeId: effectiveResumeId,
        versionId: effectiveVersionId ? effectiveVersionId : undefined,
        jobTitle: trimmedTitle,
        companyName: trimmedCompany,
        jobDescription:
          trimmedDescription.length > 0 ? trimmedDescription : undefined,
        tone,
      });
      onCreated(response.coverLetter);
    } catch {
      /* surfaced via createCoverLetter.error */
    }
  }

  return (
    <Card padding="sm">
      <CardHeader className="mb-3 pr-8">
        <div>
          <CardTitle className="text-base">Generate cover letter</CardTitle>
          <CardDescription className="mt-0.5">
            Select a resume version and add details about the role.
          </CardDescription>
        </div>
      </CardHeader>

      {resumesLoading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          {resumes.length === 0 && (
            <div className="flex items-start gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 text-xs text-[var(--ink-muted)]">
              <FileText size={14} className="shrink-0 mt-0.5" />
              <p className="leading-snug">
                No resumes yet. Upload a resume first, then come back to write
                a cover letter.{" "}
                <button
                  type="button"
                  onClick={() => nav("/resumes")}
                  className="font-medium text-[var(--accent-strong)] hover:underline"
                >
                  Go to resumes
                </button>
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <FieldLabel>Resume</FieldLabel>
              <SelectControl
                value={effectiveResumeId}
                onChange={handleResumeChange}
                disabled={resumes.length === 0 || createCoverLetter.isPending}
                aria-label="Resume"
              >
                {resumes.length === 0 ? (
                  <option value="">No resumes yet</option>
                ) : (
                  resumes.map((resume) => (
                    <option key={resume.id} value={resume.id}>
                      {resume.title}
                    </option>
                  ))
                )}
              </SelectControl>
            </div>

            <div>
              <FieldLabel>Version</FieldLabel>
              <SelectControl
                value={effectiveVersionId}
                onChange={handleVersionChange}
                disabled={
                  resumes.length === 0 ||
                  versions.length === 0 ||
                  detailQuery.isLoading ||
                  createCoverLetter.isPending
                }
                aria-label="Resume version"
              >
                {resumes.length === 0 ? (
                  <option value="">No version</option>
                ) : versions.length === 0 ? (
                  <option value="">
                    {detailQuery.isLoading
                      ? "Loading versions..."
                      : "No versions"}
                  </option>
                ) : (
                  versions.map((version) => (
                    <option key={version.id} value={version.id}>
                      {version.label} · {version.title}
                    </option>
                  ))
                )}
              </SelectControl>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <FieldLabel>Job title</FieldLabel>
              <Input
                value={jobTitle}
                onChange={(event: ChangeEvent<HTMLInputElement>): void =>
                  setJobTitle(event.target.value)
                }
                maxLength={120}
                placeholder="Senior Frontend Engineer"
                className="px-3.5"
                disabled={createCoverLetter.isPending}
              />
            </div>

            <div>
              <FieldLabel>Company</FieldLabel>
              <Input
                value={companyName}
                onChange={(event: ChangeEvent<HTMLInputElement>): void =>
                  setCompanyName(event.target.value)
                }
                maxLength={120}
                placeholder="Acme Corp"
                className="px-3.5"
                disabled={createCoverLetter.isPending}
              />
            </div>
          </div>

          <OptionCardGroup
            label="Tone"
            value={tone}
            options={COVER_LETTER_TONES}
            onChange={(value: string): void => {
              setTone(value as CoverLetterTone);
              if (formError) setFormError("");
            }}
            disabled={createCoverLetter.isPending}
          />

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label
                htmlFor="cover-letter-job-description"
                className="text-xs font-medium text-[var(--ink-muted)]"
              >
                Job description (optional)
              </label>
              <span className="text-[11px] text-[var(--ink-muted)] tabular">
                {jobDescription.length.toLocaleString()} / 20,000
              </span>
            </div>
            <textarea
              id="cover-letter-job-description"
              value={jobDescription}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>): void => {
                setJobDescription(event.target.value);
                if (formError) setFormError("");
              }}
              maxLength={20000}
              rows={4}
              placeholder="Paste the job description to tailor the letter..."
              disabled={createCoverLetter.isPending}
              className="w-full min-h-[104px] resize-y rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none transition-colors focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/15 disabled:opacity-50"
            />
          </div>

          {visibleError && (
            <div className="text-xs text-[var(--danger)] bg-[var(--danger-soft)] rounded-xl px-3 py-2">
              {visibleError}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-0.5 flex-wrap">
            <p className="text-[11px] leading-snug text-[var(--ink-muted)] max-w-[260px]">
              Every claim is grounded in your resume — nothing is invented.
            </p>
            <Button
              type="submit"
              variant="accent"
              size="md"
              disabled={
                createCoverLetter.isPending ||
                detailQuery.isLoading ||
                !effectiveVersionId ||
                trimmedTitle.length === 0 ||
                trimmedCompany.length === 0
              }
              className="shrink-0"
            >
              {createCoverLetter.isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Writing…
                </>
              ) : (
                <>
                  <Mail size={14} /> Generate letter
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
