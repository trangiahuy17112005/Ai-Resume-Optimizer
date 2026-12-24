import { useCallback, useEffect, useState } from "react";
import type { ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  UploadCloud,
} from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { UploadModal } from "../components/resume/UploadModal";
import { ResumeRow } from "../components/resume/ResumeRow";
import { ResumeFilterBar } from "../components/resume/ResumeFilterBar";
import { useResumesList } from "../hooks/useResumes";
import type {
  Resume,
  ResumeFormatFilter,
  ResumeSortOption,
} from "../services/resume";

export default function Resumes(): ReactElement {
  const nav = useNavigate();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [formatFilter, setFormatFilter] = useState<ResumeFormatFilter>("all");
  const [sortBy, setSortBy] = useState<ResumeSortOption>("newest");
  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);
  const closeUploadModal = useCallback((): void => {
    setUploadModalOpen(false);
  }, []);
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const { data: resumePage, isLoading } = useResumesList(
    page,
    6,
    formatFilter,
    sortBy,
    searchQuery
  );
  const resumes = resumePage?.resumes;
  const pagination = resumePage?.pagination;
  const normalizedSearch = searchInput.trim().toLocaleLowerCase();
  const visibleResumes = resumes?.filter((resume) => {
    if (!normalizedSearch) return true;
    return resume.title.toLocaleLowerCase().includes(normalizedSearch);
  });
  const isEmptyLibrary =
    !isLoading &&
    visibleResumes != null &&
    visibleResumes.length === 0 &&
    formatFilter === "all" &&
    !normalizedSearch;

  function handleUploaded(resume: Resume, analysisError: string | null): void {
    setUploadModalOpen(false);
    if (analysisError) {
      nav(`/resumes/${resume.id}`, { state: { analysisError } });
      return;
    }

    nav(`/resumes/${resume.id}`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your Resumes"
        description="Upload a new one or pick up where you left off."
        actions={
          isEmptyLibrary ? undefined : (
            <Button
              type="button"
              variant="accent"
              size="md"
              onClick={() => setUploadModalOpen(true)}
            >
              <UploadCloud size={15} /> Upload
            </Button>
          )
        }
      />

      <div className="space-y-3">
        <ResumeFilterBar
          searchQuery={searchInput}
          onSearchChange={setSearchInput}
          formatFilter={formatFilter}
          onFormatChange={(format) => {
            setFormatFilter(format);
            setPage(1);
          }}
          sortBy={sortBy}
          onSortChange={(sort) => {
            setSortBy(sort);
            setPage(1);
          }}
        />

        {isLoading && (
          <>
            <Skeleton className="h-[88px] rounded-2xl" />
            <Skeleton className="h-[88px] rounded-2xl" />
            <Skeleton className="h-[88px] rounded-2xl" />
          </>
        )}

        {!isLoading && visibleResumes && visibleResumes.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={isEmptyLibrary ? "No resumes yet" : "No matching resumes"}
            description={
              isEmptyLibrary
                ? "Upload your first PDF or DOCX — we'll parse it, score it, and suggest stronger bullets."
                : "Try a different search or file format."
            }
            action={
              isEmptyLibrary ? (
                <Button
                  type="button"
                  variant="accent"
                  size="lg"
                  onClick={() => setUploadModalOpen(true)}
                >
                  <UploadCloud size={16} /> Upload your first resume
                </Button>
              ) : undefined
            }
          />
        ) : null}

        {!isLoading && visibleResumes
          ? visibleResumes.map((resume) => (
              <ResumeRow
                key={resume.id}
                resume={resume}
                onDeleted={() => {
                  if (resumes?.length === 1 && page > 1) {
                    setPage((currentPage) => currentPage - 1);
                  }
                }}
              />
            ))
          : null}

        {!isLoading && pagination && pagination.totalPages > 1 && (
          <nav
            aria-label="Resume list pagination"
            className="flex flex-wrap items-center justify-center gap-2 pt-3"
          >
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((currentPage) => currentPage - 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40 dark:border-slate-700 dark:bg-white dark:text-slate-700 dark:hover:bg-slate-100"
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>
            {Array.from(
              { length: pagination.totalPages },
              (_, index) => index + 1
            ).map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                aria-label={`Page ${pageNumber}`}
                aria-current={pageNumber === page ? "page" : undefined}
                onClick={() => setPage(pageNumber)}
                className={`h-9 min-w-9 rounded-lg border px-3 text-sm font-medium transition-colors ${
                  pageNumber === page
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-white dark:text-slate-700 dark:hover:bg-slate-100"
                }`}
              >
                {pageNumber}
              </button>
            ))}
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((currentPage) => currentPage + 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40 dark:border-slate-700 dark:bg-white dark:text-slate-700 dark:hover:bg-slate-100"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </nav>
        )}
      </div>

      <UploadModal
        open={uploadModalOpen}
        onClose={closeUploadModal}
        onUploaded={handleUploaded}
      />
    </div>
  );
}
