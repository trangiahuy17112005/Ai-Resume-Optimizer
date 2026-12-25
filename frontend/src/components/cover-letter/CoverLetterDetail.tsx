import { useMemo, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";
import { pdf } from "@react-pdf/renderer";
import {
  Download,
  FileText,
  Lightbulb,
  Loader2,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { OptionCardGroup } from "../ui/OptionCardGroup";
import { CoverLetterPdfDocument } from "./CoverLetterDocument";
import {
  useDeleteCoverLetter,
  useImproveCoverLetter,
  useUpdateCoverLetter,
} from "../../hooks/useCoverLetters";
import { useAuth } from "../../context/AuthContext";
import {
  COVER_LETTER_TONES,
  coverLetterToneLabel,
} from "../../lib/coverLetter";
import type { CoverLetter, CoverLetterTone } from "../../services/coverLetters";
import { coverLetterApi } from "../../services/coverLetters";

interface CoverLetterDetailProps {
  letter: CoverLetter;
  onDeleted: (id: string) => void;
}

function sanitizeFileNamePart(value: string, fallback: string): string {
  const sanitized = value
    .replace(/[^a-z0-9\-_ ]/gi, "")
    .trim()
    .replace(/\s+/g, "_");

  return sanitized.length > 0 ? sanitized : fallback;
}

function buildFileName(
  companyName: string,
  jobTitle: string,
  extension: string
): string {
  const company = sanitizeFileNamePart(companyName, "Company");
  const role = sanitizeFileNamePart(jobTitle, "Role");

  return `${company}_${role}_Cover_Letter.${extension}`;
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function CoverLetterDetail({
  letter,
  onDeleted,
}: CoverLetterDetailProps): ReactElement {
  const { user } = useAuth();
  const updateCoverLetter = useUpdateCoverLetter();
  const improveCoverLetter = useImproveCoverLetter();
  const deleteCoverLetter = useDeleteCoverLetter();

  const [content, setContent] = useState<string>(letter.content);
  const [jobTitle, setJobTitle] = useState<string>(letter.jobTitle);
  const [companyName, setCompanyName] = useState<string>(letter.companyName);
  const [tone, setTone] = useState<CoverLetterTone>(letter.tone);
  const [instruction, setInstruction] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [exportingPdf, setExportingPdf] = useState<boolean>(false);
  const [exportingDocx, setExportingDocx] = useState<boolean>(false);

  const trimmedContent = content.trim();
  const trimmedTitle = jobTitle.trim();
  const trimmedCompany = companyName.trim();
  const wordCount = useMemo((): number => {
    if (trimmedContent.length === 0) {
      return 0;
    }

    return trimmedContent.split(/\s+/).length;
  }, [trimmedContent]);

  const isDirty =
    trimmedContent !== letter.content ||
    trimmedTitle !== letter.jobTitle ||
    trimmedCompany !== letter.companyName ||
    tone !== letter.tone;

  const mutationError = updateCoverLetter.error
    ? updateCoverLetter.error.message
    : improveCoverLetter.error
      ? improveCoverLetter.error.message
      : "";
  const visibleError = formError ? formError : mutationError;
  const highlights = letter.keyHighlights ? letter.keyHighlights : [];

  function applyLetter(next: CoverLetter): void {
    setContent(next.content);
    setJobTitle(next.jobTitle);
    setCompanyName(next.companyName);
    setTone(next.tone);
    setFormError("");
  }

  async function handleSave(): Promise<void> {
    if (trimmedContent.length === 0) {
      setFormError("Cover letter content is required.");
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

    setFormError("");

    try {
      const response = await updateCoverLetter.mutateAsync({
        id: letter.id,
        payload: {
          content: trimmedContent,
          jobTitle: trimmedTitle,
          companyName: trimmedCompany,
          tone,
        },
      });
      applyLetter(response.coverLetter);
    } catch {
      /* surfaced via updateCoverLetter.error */
    }
  }

  async function handleImprove(): Promise<void> {
    if (trimmedContent.length === 0) {
      setFormError("Write some content before asking AI to improve it.");
      return;
    }

    if (isDirty) {
      setFormError("Save your edits before running AI improvement.");
      return;
    }

    setFormError("");

    try {
      const trimmedInstruction = instruction.trim();
      const response = await improveCoverLetter.mutateAsync({
        id: letter.id,
        payload: {
          instruction:
            trimmedInstruction.length > 0 ? trimmedInstruction : undefined,
        },
      });
      applyLetter(response.coverLetter);
      setInstruction("");
    } catch {
      /* surfaced via improveCoverLetter.error */
    }
  }

  async function handleExportPdf(): Promise<void> {
    if (trimmedContent.length === 0) {
      setFormError("There is no content to export yet.");
      return;
    }

    setExportingPdf(true);

    try {
      const documentElement = (
        <CoverLetterPdfDocument
          content={trimmedContent}
          candidateName={user && user.name ? user.name : ""}
          candidateEmail={user && user.email ? user.email : ""}
          jobTitle={trimmedTitle}
          companyName={trimmedCompany}
        />
      );
      const blob = await pdf(documentElement).toBlob();
      downloadBlob(blob, buildFileName(trimmedCompany, trimmedTitle, "pdf"));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not export PDF.";
      setFormError(message);
    } finally {
      setExportingPdf(false);
    }
  }

  async function handleExportDocx(): Promise<void> {
    setExportingDocx(true);

    try {
      const blob = await coverLetterApi.exportDocx(letter.id);
      downloadBlob(blob, buildFileName(trimmedCompany, trimmedTitle, "docx"));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not export DOCX.";
      setFormError(message);
    } finally {
      setExportingDocx(false);
    }
  }

  async function handleDelete(): Promise<void> {
    const confirmed = window.confirm(
      "Delete this cover letter? This cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteCoverLetter.mutateAsync(letter.id);
      onDeleted(letter.id);
    } catch {
      /* surfaced via toast in the mutation hook */
    }
  }

  const isBusy =
    updateCoverLetter.isPending ||
    improveCoverLetter.isPending ||
    deleteCoverLetter.isPending ||
    exportingPdf ||
    exportingDocx;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="min-w-0 lg:col-span-8 space-y-4">
        <Card padding="sm">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="text-base">Cover letter</CardTitle>
              <CardDescription className="mt-0.5">
                {wordCount} word{wordCount === 1 ? "" : "s"} ·{" "}
                {coverLetterToneLabel(letter.tone)} tone
              </CardDescription>
            </div>
          </CardHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-medium text-[var(--ink-muted)] mb-1 block">
                Job title
              </label>
              <Input
                value={jobTitle}
                onChange={(event: ChangeEvent<HTMLInputElement>): void => {
                  setJobTitle(event.target.value);
                  if (formError) setFormError("");
                }}
                maxLength={120}
                className="px-3.5"
                disabled={isBusy}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--ink-muted)] mb-1 block">
                Company
              </label>
              <Input
                value={companyName}
                onChange={(event: ChangeEvent<HTMLInputElement>): void => {
                  setCompanyName(event.target.value);
                  if (formError) setFormError("");
                }}
                maxLength={120}
                className="px-3.5"
                disabled={isBusy}
              />
            </div>
          </div>

          <div className="mt-3">
            <OptionCardGroup
              label="Tone"
              value={tone}
              options={COVER_LETTER_TONES}
              onChange={(value: string): void => {
                setTone(value as CoverLetterTone);
                if (formError) setFormError("");
              }}
              disabled={isBusy}
            />
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between gap-2 mb-1">
              <label
                htmlFor="cover-letter-content"
                className="text-xs font-medium text-[var(--ink-muted)]"
              >
                Content
              </label>
              <span className="text-[11px] text-[var(--ink-muted)] tabular">
                {content.length.toLocaleString()} / 30,000
              </span>
            </div>
            <textarea
              id="cover-letter-content"
              value={content}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>): void => {
                setContent(event.target.value);
                if (formError) setFormError("");
              }}
              maxLength={30000}
              rows={18}
              disabled={improveCoverLetter.isPending}
              className="w-full min-h-[380px] resize-y rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-sm leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none transition-colors focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/15 disabled:opacity-60"
            />
          </div>

          {visibleError && (
            <div className="mt-2.5 text-xs text-[var(--danger)] bg-[var(--danger-soft)] rounded-xl px-3 py-2">
              {visibleError}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                variant="accent"
                size="sm"
                disabled={!isDirty || isBusy || trimmedContent.length === 0}
                onClick={() => void handleSave()}
              >
                {updateCoverLetter.isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    <Save size={14} /> Save changes
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={() => void handleExportPdf()}
              >
                {exportingPdf ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> PDF…
                  </>
                ) : (
                  <>
                    <Download size={14} /> PDF
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={() => void handleExportDocx()}
              >
                {exportingDocx ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> DOCX…
                  </>
                ) : (
                  <>
                    <FileText size={14} /> DOCX
                  </>
                )}
              </Button>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isBusy}
              onClick={() => void handleDelete()}
              className="text-[var(--ink-muted)] hover:text-[var(--danger)]"
            >
              {deleteCoverLetter.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Trash2 size={14} />
              )}
              Delete
            </Button>
          </div>
        </Card>
      </div>

      <div className="min-w-0 lg:col-span-4 space-y-4">
        <Card padding="sm">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="text-base">Improve with AI</CardTitle>
              <CardDescription className="mt-0.5">
                Rewrite the letter with a specific instruction. Save manual
                edits first.
              </CardDescription>
            </div>
          </CardHeader>

          <label
            htmlFor="cover-letter-instruction"
            className="text-xs font-medium text-[var(--ink-muted)] mb-1 block"
          >
            Instruction (optional)
          </label>
          <textarea
            id="cover-letter-instruction"
            value={instruction}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>): void => {
              setInstruction(event.target.value);
              if (formError) setFormError("");
            }}
            maxLength={1000}
            rows={3}
            placeholder="Make it more concise and emphasize measurable impact..."
            disabled={improveCoverLetter.isPending}
            className="w-full min-h-[84px] resize-y rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none transition-colors focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/15 disabled:opacity-50"
          />

          <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
            <p className="text-[11px] leading-snug text-[var(--ink-muted)] max-w-[190px]">
              Facts stay grounded in your resume.
            </p>
            <Button
              type="button"
              variant="accent"
              size="sm"
              disabled={
                improveCoverLetter.isPending ||
                isDirty ||
                trimmedContent.length === 0
              }
              onClick={() => void handleImprove()}
              className="shrink-0"
            >
              {improveCoverLetter.isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Improving…
                </>
              ) : (
                <>
                  <RefreshCw size={14} /> Improve with AI
                </>
              )}
            </Button>
          </div>
        </Card>

        <Card padding="sm">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="text-base">Key highlights</CardTitle>
              <CardDescription className="mt-0.5">
                Why this profile fits the role
              </CardDescription>
            </div>
          </CardHeader>

          {highlights.length === 0 ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3 text-xs text-[var(--ink-muted)]">
              <Lightbulb size={14} className="shrink-0 mt-0.5" />
              <span>No highlights yet. Run Improve with AI to refresh them.</span>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {highlights.map((highlight, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <span className="h-5 w-5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[11px] font-semibold tabular flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <p className="text-sm text-[var(--ink)] leading-relaxed">
                    {highlight}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
