import { useMemo, useState } from "react";
import type {
  ChangeEvent,
  KeyboardEvent,
  ReactElement,
  ReactNode,
} from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  Loader2,
  FileText,
  Download,
  Pencil,
  Check,
  X,
  RotateCcw,
} from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../components/ui/Tabs";
import { AtsGauge } from "../components/dashboard/AtsGauge";
import { ScoreBreakdown } from "../components/analysis/ScoreBreakdown";
import { IssuesList } from "../components/analysis/IssuesList";
import { StrengthsList } from "../components/analysis/StrengthsList";
import { KeywordChips } from "../components/analysis/KeywordChips";
import { BulletRewrites } from "../components/analysis/BulletRewrites";
import { VersionSwitcher } from "../components/resume/VersionSwitcher";
import { DiffView } from "../components/resume/DiffView";
import { relativeTime } from "../lib/utils";
import { ApiClientError } from "../services/client";
import {
  useResume,
  useAnalysisForVersion,
  useAnalyzeResume,
  useApplyRewrites,
  useUpdateResume,
} from "../hooks/useResumes";
import type {
  ParsedBasics,
  ParsedSections,
  ResumeVersion,
} from "../services/resume";

interface PreviewLabelProps {
  children: ReactNode;
}

interface ParsedSectionsPreviewProps {
  version: ResumeVersion;
}

interface ResumeDetailLocationState {
  analysisError?: string;
}

export default function ResumeDetail(): ReactElement {
  const { id } = useParams();
  const nav = useNavigate();
  const location = useLocation();
  const locationState = location.state as ResumeDetailLocationState | null;
  const initialAnalysisError =
    locationState && typeof locationState.analysisError === "string"
      ? locationState.analysisError
      : "";
  const [uploadAnalysisError, setUploadAnalysisError] = useState<string>(
    initialAnalysisError
  );

  const { data, isLoading, error } = useResume(id);
  const resume = data;
  const versions = useMemo(
    (): ResumeVersion[] => (data && data.versions ? data.versions : []),
    [data]
  );

  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null
  );
  const defaultVersionId = useMemo((): string | null => {
    if (resume && resume.currentVersionId) return resume.currentVersionId;
    return versions.length > 0 ? versions[versions.length - 1].id : null;
  }, [resume, versions]);
  const activeVersionId = selectedVersionId
    ? selectedVersionId
    : defaultVersionId;

  const activeVersion = useMemo(
    (): ResumeVersion | undefined =>
      versions.find((version) => version.id === activeVersionId),
    [versions, activeVersionId]
  );
  const isLatestVersion = Boolean(
    activeVersion &&
      resume &&
      resume.currentVersionId &&
      activeVersion.id === resume.currentVersionId
  );

  const analysisQuery = useAnalysisForVersion(
    id,
    activeVersionId ? activeVersionId : undefined
  );
  const analysis = analysisQuery.data;
  const analysisNotFound =
    analysisQuery.error instanceof ApiClientError &&
    analysisQuery.error.status === 404;

  const analyze = useAnalyzeResume(id ? id : "");
  const applyRewrites = useApplyRewrites(id ? id : "");
  const [targetRole, setTargetRole] = useState<string>("");
  const [tab, setTab] = useState<string>("score");
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [titleDraft, setTitleDraft] = useState<string>("");
  const [titleError, setTitleError] = useState<string>("");
  const updateTitle = useUpdateResume(id ? id : "");

  function startEditingTitle(): void {
    if (!resume) return;
    setTitleDraft(resume.title);
    setTitleError("");
    setIsEditingTitle(true);
  }

  function cancelEditingTitle(): void {
    setTitleDraft(resume ? resume.title : "");
    setTitleError("");
    setIsEditingTitle(false);
  }

  async function saveTitle(): Promise<void> {
    if (!id) return;

    const trimmedTitle = titleDraft.trim();
    if (!trimmedTitle) {
      setTitleError("Title cannot be empty");
      return;
    }

    setTitleError("");
    try {
      await updateTitle.mutateAsync({ title: trimmedTitle });
      setIsEditingTitle(false);
    } catch {
      /* surfaced below */
    }
  }

  function handleTitleKeyDown(
    event: KeyboardEvent<HTMLInputElement>
  ): void {
    if (event.key === "Enter") {
      event.preventDefault();
      if (!updateTitle.isPending) void saveTitle();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancelEditingTitle();
    }
  }

  function handleSelectVersion(versionId: string): void {
    setSelectedVersionId(versionId);
    applyRewrites.reset();
  }

  async function runAnalyze(): Promise<void> {
    if (!activeVersionId) return;
    try {
      await analyze.mutateAsync({
        versionId: activeVersionId,
        targetRole: targetRole.trim() ? targetRole.trim() : undefined,
      });
      setUploadAnalysisError("");
    } catch {
      /* surfaced below */
    }
  }

  async function runApplyRewrites(rewriteIds: string[]): Promise<void> {
    if (!analysis || !activeVersionId) return;
    try {
      const res = await applyRewrites.mutateAsync({
        versionId: activeVersionId,
        analysisId: analysis.id,
        rewriteIds: rewriteIds.length ? rewriteIds : undefined,
      });
      if (res && res.version) {
        const newVersionId = res.version.id;
        setSelectedVersionId(newVersionId);
        applyRewrites.reset();
        setTab("score");
        // Auto-analyze the new version with the same target role so the user
        // immediately sees whether their rewrites moved the score.
        try {
          await analyze.mutateAsync({
            versionId: newVersionId,
            targetRole: targetRole.trim() ? targetRole.trim() : undefined,
          });
        } catch {
          /* surfaced via analyze.error inside the Run analysis card */
        }
      }
    } catch {
      /* surfaced inside the card */
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-1/3 rounded-2xl" />
        <Skeleton className="h-[400px] rounded-3xl" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={FileText}
        title="Resume not found"
        description={error.message}
        action={
          <Button variant="outline" onClick={() => nav("/resumes")}>
            Back to resumes
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          isEditingTitle ? (
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Input
                  value={titleDraft}
                  onChange={(event: ChangeEvent<HTMLInputElement>): void => {
                    setTitleDraft(event.target.value);
                    if (titleError) setTitleError("");
                  }}
                  onKeyDown={handleTitleKeyDown}
                  disabled={updateTitle.isPending}
                  aria-label="Resume title"
                  maxLength={120}
                  className="h-9 max-w-[360px]"
                  autoFocus
                />
                <Button
                  type="button"
                  variant="soft"
                  size="iconSm"
                  onClick={() => void saveTitle()}
                  disabled={
                    updateTitle.isPending || titleDraft.trim().length === 0
                  }
                  aria-label="Save resume title"
                >
                  {updateTitle.isPending ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Check size={14} />
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="iconSm"
                  onClick={cancelEditingTitle}
                  disabled={updateTitle.isPending}
                  aria-label="Cancel editing resume title"
                >
                  <X size={14} />
                </Button>
              </div>
              {(titleError || updateTitle.error) && (
                <p className="text-xs text-[var(--danger)]">
                  {titleError
                    ? titleError
                    : updateTitle.error?.message}
                </p>
              )}
            </div>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span>{resume ? resume.title : "Resume"}</span>
              {resume && (
                <Button
                  type="button"
                  variant="ghost"
                  size="iconSm"
                  onClick={startEditingTitle}
                  aria-label="Edit resume title"
                  className="shrink-0"
                >
                  <Pencil size={14} />
                </Button>
              )}
            </span>
          )
        }
        description={
          resume
            ? `Updated ${relativeTime(resume.updatedAt)} · ${versions.length} version${
                versions.length > 1 ? "s" : ""
              }`
            : ""
        }
        actions={
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => nav("/resumes")}>
              <ArrowLeft size={14} /> All resumes
            </Button>
            <Button
              variant="accent"
              onClick={() => nav(`/resumes/${id}/export`)}
            >
              <Download size={14} /> Export
            </Button>
          </div>
        }
      />

      <Card>
        <div className="flex flex-wrap items-end gap-4 justify-between">
          <div className="space-y-2">
            <CardTitle className="text-base">Run analysis</CardTitle>
            <CardDescription>
              Score this version with AI and get issues, strengths, and
              rewrites.
            </CardDescription>
            <VersionSwitcher
              versions={versions}
              activeId={activeVersionId ? activeVersionId : undefined}
              onChange={handleSelectVersion}
            />
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-1 sm:min-w-[280px] sm:max-w-[520px] sm:flex-row sm:items-center">
            <Input
              placeholder="Target role (optional, e.g. Senior Frontend Engineer)"
              value={targetRole}
              onChange={(event: ChangeEvent<HTMLInputElement>): void =>
                setTargetRole(event.target.value)
              }
            />
            <Button
              variant="accent"
              size="lg"
              onClick={runAnalyze}
              disabled={analyze.isPending || !activeVersionId}
              className="w-full shrink-0 sm:w-auto"
            >
              {analyze.isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Analyzing…
                </>
              ) : analysis ? (
                <>
                  <RotateCcw size={14} /> Re-analyze
                </>
              ) : (
                <>
                  <Activity size={14} /> Analyze
                </>
              )}
            </Button>
          </div>
        </div>
        {analyze.error && (
          <div className="mt-4 text-xs text-[var(--danger)] bg-[var(--danger-soft)] rounded-xl px-3 py-2">
            {analyze.error.message}
          </div>
        )}
        {uploadAnalysisError && !analyze.error && (
          <div className="mt-4 flex items-start justify-between gap-3 text-xs text-[var(--warning)] bg-[var(--warning-soft)] rounded-xl px-3 py-2">
            <span>
              Upload succeeded, but AI analysis didn't finish:{" "}
              {uploadAnalysisError} You can click{" "}
              {analysis ? "Re-analyze" : "Analyze"} above to try again.
            </span>
            <button
              type="button"
              onClick={() => setUploadAnalysisError("")}
              aria-label="Dismiss analysis error"
              className="shrink-0 rounded-full p-0.5 transition-colors hover:bg-[var(--surface)]/40"
            >
              <X size={13} />
            </button>
          </div>
        )}
      </Card>

      {!analysis && analysisNotFound && (
        <EmptyState
          icon={Activity}
          title="No analysis yet"
          description="Click Analyze above to score this resume version with AI."
        />
      )}

      {!analysis && analysisQuery.isError && !analysisNotFound && (
        <EmptyState
          icon={Activity}
          title="Couldn't load analysis"
          description={analysisQuery.error.message}
        />
      )}

      {analysisQuery.isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Skeleton className="h-[280px] rounded-3xl" />
          <Skeleton className="h-[280px] rounded-3xl lg:col-span-2" />
        </div>
      )}

      {analysis && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4">
              <AtsGauge score={analysis.atsScore} delta={0} />
            </div>
            <div className="lg:col-span-5">
              <ScoreBreakdown breakdown={analysis.scoreBreakdown} />
            </div>
            <div className="lg:col-span-3">
              <Card className="h-full flex flex-col">
                <CardHeader>
                  <div>
                    <CardTitle className="text-base">Verdict</CardTitle>
                    <CardDescription className="mt-1">
                      AI overall summary
                    </CardDescription>
                  </div>
                </CardHeader>
                <p className="text-sm text-[var(--ink)] leading-relaxed">
                  {analysis.summary}
                </p>
              </Card>
            </div>
          </div>

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="score">Issues</TabsTrigger>
              <TabsTrigger value="strengths">Strengths</TabsTrigger>
              <TabsTrigger value="keywords">Keywords</TabsTrigger>
              <TabsTrigger value="rewrites">Rewrites</TabsTrigger>
              {versions.length >= 2 && (
                <TabsTrigger value="diff">Diff</TabsTrigger>
              )}
            </TabsList>

            <div className="mt-5">
              <TabsContent value="score">
                <IssuesList issues={analysis.issues ? analysis.issues : []} />
              </TabsContent>
              <TabsContent value="strengths">
                <StrengthsList
                  strengths={analysis.strengths ? analysis.strengths : []}
                />
              </TabsContent>
              <TabsContent value="keywords">
                <KeywordChips
                  present={analysis.keywordsPresent}
                  missing={analysis.keywordsMissing}
                />
              </TabsContent>
              <TabsContent value="rewrites">
                <BulletRewrites
                  key={`${activeVersionId ? activeVersionId : "none"}-${analysis.id}`}
                  rewrites={
                    analysis.bulletRewrites ? analysis.bulletRewrites : []
                  }
                  onApply={runApplyRewrites}
                  isApplying={applyRewrites.isPending}
                  canApply={isLatestVersion}
                  disabledReason={
                    isLatestVersion
                      ? undefined
                      : "Switch to the latest version to apply rewrites."
                  }
                  error={
                    applyRewrites.error
                      ? applyRewrites.error.message
                      : undefined
                  }
                />
              </TabsContent>
              <TabsContent value="diff">
                <DiffView resumeId={id ? id : ""} versions={versions} />
              </TabsContent>
            </div>
          </Tabs>
        </>
      )}

      {activeVersion && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="text-base">
                Parsed Sections ({activeVersion.label})
              </CardTitle>
              <CardDescription className="mt-1">
                Quick preview of what we extracted from your resume
              </CardDescription>
            </div>
          </CardHeader>
          <ParsedSectionsPreview version={activeVersion} />
        </Card>
      )}
    </div>
  );
}

function PreviewLabel({ children }: PreviewLabelProps): ReactElement {
  return (
    <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)] mb-1.5">
      {children}
    </div>
  );
}

function getSafeHttpUrl(value?: string): string | undefined {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

function ParsedSectionsPreview({
  version,
}: ParsedSectionsPreviewProps): ReactElement {
  const sections: ParsedSections = version.parsedSections
    ? version.parsedSections
    : {};
  const basics: ParsedBasics = sections.basics ? sections.basics : {};
  const links = basics.links ? basics.links : [];
  const experience = sections.experience ? sections.experience : [];
  const education = sections.education ? sections.education : [];
  const skills = sections.skills ? sections.skills : [];
  const projects = sections.projects ? sections.projects : [];
  const certifications = sections.certifications ? sections.certifications : [];
  const languages = sections.languages ? sections.languages : [];
  const interests = sections.interests ? sections.interests : [];
  const hasStructuredSections =
    Boolean(sections.basics) ||
    Boolean(sections.summary) ||
    experience.length > 0 ||
    education.length > 0 ||
    skills.length > 0 ||
    projects.length > 0 ||
    certifications.length > 0 ||
    languages.length > 0 ||
    interests.length > 0;

  if (!hasStructuredSections && version.content.trim().length > 0) {
    return (
      <div className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-wrap">
        {version.content}
      </div>
    );
  }

  return (
    <div className="space-y-4 text-sm">
      {(basics.name ||
        basics.title ||
        basics.email ||
        basics.phone ||
        basics.location ||
        links.length > 0) && (
        <div className="pb-4 border-b border-[var(--border)]">
          {basics.name && (
            <div className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
              {basics.name}
            </div>
          )}
          {basics.title && (
            <div className="text-[var(--accent-strong)] text-sm">
              {basics.title}
            </div>
          )}
          <div className="text-xs text-[var(--ink-muted)] mt-1 flex flex-wrap gap-x-3 gap-y-1">
            {basics.email && <span>{basics.email}</span>}
            {basics.phone && <span>{basics.phone}</span>}
            {basics.location && <span>{basics.location}</span>}
            {links.map((link, index) => {
              const href = getSafeHttpUrl(link.url);
              const label = link.label || link.url;

              return href ? (
                <a
                  key={index}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent-strong)] hover:underline"
                >
                  {label}
                </a>
              ) : (
                <span key={index}>{label}</span>
              );
            })}
          </div>
        </div>
      )}

      {sections.summary && (
        <div>
          <PreviewLabel>Summary</PreviewLabel>
          <p className="text-[var(--ink)] leading-relaxed">
            {sections.summary}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {experience.length > 0 && (
          <div>
            <PreviewLabel>Experience ({experience.length})</PreviewLabel>
            <ul className="space-y-1.5">
              {experience.slice(0, 5).map((item, index) => (
                <li key={index}>
                  <span className="text-[var(--ink)] font-medium">
                    {item.role}
                  </span>
                  {item.company && (
                    <span className="text-[var(--ink-muted)]">
                      {" "}
                      · {item.company}
                    </span>
                  )}
                  {item.period && (
                    <span className="ml-2 text-[11px] text-[var(--ink-muted)]">
                      {item.period}
                    </span>
                  )}
                  {item.location && (
                    <div className="text-xs text-[var(--ink-muted)]">
                      {item.location}
                    </div>
                  )}
                  {item.bullets && item.bullets.length > 0 && (
                    <ul className="mt-1 list-disc pl-4 text-xs text-[var(--ink-muted)] space-y-0.5">
                      {item.bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {education.length > 0 && (
          <div>
            <PreviewLabel>Education ({education.length})</PreviewLabel>
            <ul className="space-y-1.5">
              {education.map((item, index) => (
                <li key={index}>
                  <span className="text-[var(--ink)] font-medium">
                    {item.degree}
                  </span>
                  {item.school && (
                    <span className="text-[var(--ink-muted)]">
                      {" "}
                      · {item.school}
                    </span>
                  )}
                  {(item.period || item.location) && (
                    <div className="text-xs text-[var(--ink-muted)]">
                      {[item.period, item.location].filter(Boolean).join(" · ")}
                    </div>
                  )}
                  {item.details && (
                    <div className="text-xs text-[var(--ink-muted)]">
                      {item.details}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {skills.length > 0 && (
        <div>
          <PreviewLabel>Skills ({skills.length})</PreviewLabel>
          <p className="text-sm text-[var(--ink)] leading-relaxed">
            {skills.join(", ")}
          </p>
        </div>
      )}

      {projects.length > 0 && (
        <div>
          <PreviewLabel>Projects ({projects.length})</PreviewLabel>
          <ul className="space-y-3">
            {projects.slice(0, 5).map((project, index) => {
              const techStack = project.tech ? project.tech : [];
              const period = project.period || project.date;

              return (
                <li key={index}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[var(--ink)] font-medium min-w-0">
                      {project.name}
                    </span>
                    {period && (
                      <span className="text-[11px] text-[var(--ink-muted)] shrink-0 text-right">
                        {period}
                      </span>
                    )}
                  </div>
                  {techStack.length > 0 && (
                    <div className="mt-0.5 text-[11px] text-[var(--accent-strong)] break-words">
                      {techStack.join(" · ")}
                    </div>
                  )}
                  {project.bullets && project.bullets.length > 0 ? (
                    <ul className="mt-1 list-disc pl-4 text-xs text-[var(--ink-muted)] space-y-0.5">
                      {project.bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex}>{bullet}</li>
                      ))}
                    </ul>
                  ) : (
                    project.description && (
                      <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                        {project.description}
                      </p>
                    )
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {certifications.length > 0 && (
          <div>
            <PreviewLabel>Certifications</PreviewLabel>
            <ul className="space-y-1 text-xs text-[var(--ink-muted)]">
              {certifications.map((certification, index) => (
                <li key={index}>
                  <span className="text-[var(--ink)]">
                    {certification.name}
                  </span>
                  {certification.year && <span> · {certification.year}</span>}
                  {certification.issuer && (
                    <div className="text-[var(--ink-muted)]">
                      {certification.issuer}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {languages.length > 0 && (
          <div>
            <PreviewLabel>Languages</PreviewLabel>
            <div className="flex flex-wrap gap-1">
              {languages.map((language, index) => (
                <Badge key={index} tone="neutral">
                  {language}
                </Badge>
              ))}
            </div>
          </div>
        )}
        {interests.length > 0 && (
          <div>
            <PreviewLabel>Interests</PreviewLabel>
            <div className="flex flex-wrap gap-1">
              {interests.map((interest, index) => (
                <Badge key={index} tone="neutral">
                  {interest}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
