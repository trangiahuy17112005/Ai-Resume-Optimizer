import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import { ArrowLeft, Download, FileText, Loader2 } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { VersionSwitcher } from "../components/resume/VersionSwitcher";
import { ResumeDocument } from "../components/export/ResumeDocument";
import { useResume, useFullVersion } from "../hooks/useResumes";
import { dashboardKey } from "../hooks/useDashboard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/UIContext";
import { resumeApi } from "../services/resume";
import type { ResumeVersion } from "../services/resume";

export default function Export(): ReactElement {
  const { id } = useParams();
  const nav = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { user } = useAuth();

  const { data: resume, isLoading, error } = useResume(id);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null
  );
  const [docxLoading, setDocxLoading] = useState<boolean>(false);

  const versions: ResumeVersion[] =
    resume && resume.versions ? resume.versions : [];
  const currentVersionId =
    resume && resume.currentVersionId ? resume.currentVersionId : null;
  const hasCurrentVersion =
    currentVersionId != null
      ? versions.some((item) => item.id === currentVersionId)
      : false;
  const defaultVersionId =
    hasCurrentVersion && currentVersionId != null
      ? currentVersionId
      : versions.length > 0
        ? versions[versions.length - 1].id
        : null;
  const activeVersionId = selectedVersionId
    ? selectedVersionId
    : defaultVersionId;

  const fullVersion = useFullVersion(
    id,
    activeVersionId ? activeVersionId : undefined
  );
  const version = fullVersion.data;

  const resumeTitle = resume ? resume.title : undefined;

  const docProps = useMemo(
    () => ({
      user,
      version,
      title: resumeTitle,
    }),
    [user, version, resumeTitle]
  );

  const baseName = useMemo((): string => {
    const sanitized = (resumeTitle || "resume")
      .replace(/[^a-z0-9\-_ ]/gi, "")
      .trim()
      .replace(/\s+/g, "_");

    return sanitized.length > 0 ? sanitized : "resume";
  }, [resumeTitle]);

  const fileName = useMemo((): string => {
    const versionLabel = version ? version.label : "V1";

    return `${baseName}_${versionLabel}.pdf`;
  }, [baseName, version]);

  const docxFileName = useMemo((): string => {
    const versionLabel = version ? version.label : "V1";

    return `${baseName}_${versionLabel}.docx`;
  }, [baseName, version]);

  const isRewrite = version
    ? version.title.toLowerCase().includes("rewrite")
    : false;

  // Record a PDF export once the client-side PDF blob is ready and clicked.
  const handlePdfExported = (): void => {
    if (!id || !activeVersionId) {
      return;
    }

    resumeApi
      .logExport(id, activeVersionId, "pdf")
      .then((): void => {
        queryClient.invalidateQueries({ queryKey: ["analytics", "history"] });
        queryClient.invalidateQueries({ queryKey: dashboardKey });
      })
      .catch((): void => undefined);
  };

  // Download the server-generated DOCX for the active version.
  const handleDownloadDocx = async (): Promise<void> => {
    if (!id || !activeVersionId || docxLoading) {
      return;
    }

    setDocxLoading(true);
    try {
      const blob = await resumeApi.exportDocx(id, activeVersionId);
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = docxFileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      queryClient.invalidateQueries({ queryKey: ["analytics", "history"] });
      queryClient.invalidateQueries({ queryKey: dashboardKey });
      toast.success("DOCX downloaded", docxFileName);
    } catch (downloadError: unknown) {
      const message =
        downloadError instanceof Error
          ? downloadError.message
          : "Request failed";
      toast.error("Couldn't download DOCX", message);
    } finally {
      setDocxLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-1/3 rounded-2xl" />
        <Skeleton className="h-[600px] rounded-3xl" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={FileText}
        title="Couldn't load resume"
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
        title={`Export — ${resumeTitle || "Resume"}`}
        description="Preview a clean ATS-friendly PDF and download it as PDF or DOCX when it looks right."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={() => nav(id ? `/resumes/${id}` : "/resumes")}
            >
              <ArrowLeft size={14} /> Back to resume
            </Button>
          </div>
        }
      />

      <Card>
        <CardHeader className="flex-wrap">
          <div>
            <CardTitle className="text-base">Version</CardTitle>
            <CardDescription className="mt-1">
              Choose which version to export
            </CardDescription>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <VersionSwitcher
              versions={versions}
              activeId={activeVersionId ? activeVersionId : undefined}
              onChange={setSelectedVersionId}
            />
            {version && (
              <>
                <PDFDownloadLink
                  document={<ResumeDocument {...docProps} />}
                  fileName={fileName}
                >
                  {({ blob, loading }): ReactElement => (
                    <Button
                      variant="accent"
                      size="md"
                      disabled={loading}
                      onClick={(): void => {
                        if (!loading && blob) {
                          handlePdfExported();
                        }
                      }}
                    >
                      {loading ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />{" "}
                          Preparing…
                        </>
                      ) : (
                        <>
                          <Download size={14} /> Download PDF
                        </>
                      )}
                    </Button>
                  )}
                </PDFDownloadLink>
                <Button
                  variant="outline"
                  size="md"
                  disabled={docxLoading}
                  onClick={(): void => {
                    void handleDownloadDocx();
                  }}
                >
                  {docxLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />{" "}
                      Preparing…
                    </>
                  ) : (
                    <>
                      <Download size={14} /> Download DOCX
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        </CardHeader>

        {isRewrite && (
          <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
            <Badge tone="accent">AI-improved</Badge>
            This version was generated by applying AI rewrites.
          </div>
        )}
      </Card>

      {fullVersion.isLoading && <Skeleton className="h-[800px] rounded-3xl" />}

      {fullVersion.error && (
        <EmptyState
          icon={FileText}
          title="Couldn't load this version"
          description={fullVersion.error.message}
        />
      )}

      {version && (
        <Card padding="none" className="overflow-hidden">
          <PDFViewer
            style={{
              width: "100%",
              height: "min(85vh, 1000px)",
              border: "none",
              borderRadius: 20,
            }}
            showToolbar={false}
          >
            <ResumeDocument {...docProps} />
          </PDFViewer>
        </Card>
      )}
    </div>
  );
}
