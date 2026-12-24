import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  UseMutationResult,
  UseQueryResult,
} from "@tanstack/react-query";

import { useToast } from "../context/UIContext";
import { resumeApi } from "../services/resume";
import type {
  Analysis,
  AnalysisResponse,
  AnalyzePayload,
  Diff,
  DiffMode,
  ResumeDetail,
  ResumeVersion,
  RewritePayload,
  RewriteResponse,
  ResumeListResponse,
  ResumeFormatFilter,
  ResumeSortOption,
  UpdateResumePayload,
  UploadResponse,
} from "../services/resume";
import { dashboardKey } from "./useDashboard";

interface UploadVariables {
  file: File;
  title: string;
}

export const resumeKeys = {
  all: ["resumes"],
  list: (
    page?: number,
    limit = 6,
    fileType: ResumeFormatFilter = "all",
    sortBy: ResumeSortOption = "newest",
    search = ""
  ): (string | number)[] =>
    page === undefined
      ? [...resumeKeys.all, "list"]
      : [...resumeKeys.all, "list", page, limit, fileType, sortBy, search],
  detail: (id: string | undefined): unknown[] => [
    ...resumeKeys.all,
    "detail",
    id,
  ],
  analyses: (id: string | undefined): unknown[] => [
    ...resumeKeys.all,
    "analyses",
    id,
  ],
  versionAnalysis: (
    id: string | undefined,
    versionId: string | undefined
  ): unknown[] => [...resumeKeys.all, "analysis", id, versionId],
};

// Return the id or throw a clear error when a hook runs without it
function requiredId(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

// Fetch one page of resumes.
export function useResumesList(
  page = 1,
  limit = 6,
  fileType: ResumeFormatFilter = "all",
  sortBy: ResumeSortOption = "newest",
  search = ""
): UseQueryResult<ResumeListResponse> {
  return useQuery({
    queryKey: resumeKeys.list(page, limit, fileType, sortBy, search),
    queryFn: (): Promise<ResumeListResponse> =>
      resumeApi.list(page, limit, fileType, sortBy, search),
  });
}

// Fetch one resume by id
export function useResume(
  id: string | undefined
): UseQueryResult<ResumeDetail> {
  return useQuery({
    queryKey: resumeKeys.detail(id),
    queryFn: (): Promise<ResumeDetail> =>
      resumeApi.get(requiredId(id, "resume id")),
    enabled: Boolean(id),
  });
}

// Fetch the full content of one resume version
export function useFullVersion(
  id: string | undefined,
  versionId: string | undefined
): UseQueryResult<ResumeVersion> {
  return useQuery({
    queryKey: ["resumes", "fullVersion", id, versionId],
    queryFn: (): Promise<ResumeVersion> =>
      resumeApi
        .getVersion(
          requiredId(id, "resume id"),
          requiredId(versionId, "version id")
        )
        .then((data) => data.version),
    enabled: Boolean(id && versionId),
  });
}

// Fetch the analysis of one resume version
export function useAnalysisForVersion(
  id: string | undefined,
  versionId: string | undefined
): UseQueryResult<Analysis> {
  return useQuery({
    queryKey: resumeKeys.versionAnalysis(id, versionId),
    queryFn: (): Promise<Analysis> =>
      resumeApi
        .analysisForVersion(
          requiredId(id, "resume id"),
          requiredId(versionId, "version id")
        )
        .then((data) => data.analysis),
    enabled: Boolean(id && versionId),
    retry: false,
  });
}

// Fetch every analysis of one resume
export function useAnalyses(
  id: string | undefined
): UseQueryResult<Analysis[]> {
  return useQuery({
    queryKey: resumeKeys.analyses(id),
    queryFn: (): Promise<Analysis[]> =>
      resumeApi
        .analyses(requiredId(id, "resume id"))
        .then((data) => data.analyses),
    enabled: Boolean(id),
  });
}

// Upload a resume file
export function useUploadResume(): UseMutationResult<
  UploadResponse,
  Error,
  UploadVariables
> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (data: UploadVariables): Promise<UploadResponse> =>
      resumeApi.upload(data.file, data.title),
    onSuccess: (data: UploadResponse): void => {
      const title = data.resume ? data.resume.title : "Resume";

      queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
      queryClient.invalidateQueries({ queryKey: dashboardKey });
      queryClient.invalidateQueries({ queryKey: ["analytics", "history"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "versions"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "insights"] });
      toast.success("Resume uploaded", `${title} · parsed and ready as V1`);
    },
    onError: (error: Error): void => {
      toast.error("Upload failed", error.message);
    },
  });
}

// Analyze a resume version
export function useAnalyzeResume(
  id: string
): UseMutationResult<AnalysisResponse, Error, AnalyzePayload> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (data: AnalyzePayload): Promise<AnalysisResponse> =>
      resumeApi.analyze(id, data),
    onSuccess: (data: AnalysisResponse): void => {
      queryClient.invalidateQueries({ queryKey: resumeKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: resumeKeys.analyses(id) });
      queryClient.invalidateQueries({ queryKey: dashboardKey });
      queryClient.invalidateQueries({ queryKey: ["analytics", "history"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "versions"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "insights"] });
      queryClient.invalidateQueries({
        queryKey: resumeKeys.versionAnalysis(id, data.analysis.versionId),
      });
      toast.success(
        "Analysis complete",
        `ATS score ${data.analysis.atsScore} / 100`
      );
    },
    onError: (error: Error): void => {
      toast.error("Analysis failed", error.message);
    },
  });
}

// Apply the suggested rewrites to a resume
export function useApplyRewrites(
  id: string
): UseMutationResult<RewriteResponse, Error, RewritePayload> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (data: RewritePayload): Promise<RewriteResponse> =>
      resumeApi.rewrite(id, data),
    onSuccess: (data: RewriteResponse): void => {
      const count = data.appliedCount ? data.appliedCount : 0;
      const label = data.version ? data.version.label : "New version";

      queryClient.invalidateQueries({ queryKey: resumeKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
      queryClient.invalidateQueries({ queryKey: dashboardKey });
      queryClient.invalidateQueries({ queryKey: ["analytics", "history"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "versions"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "insights"] });
      toast.success(
        `${count} bullet${count === 1 ? "" : "s"} applied`,
        `${label} created`
      );
    },
    onError: (error: Error): void => {
      toast.error("Couldn't apply rewrites", error.message);
    },
  });
}

// Rename a resume
export function useUpdateResume(
  id: string
): UseMutationResult<ResumeDetail, Error, UpdateResumePayload> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (data: UpdateResumePayload): Promise<ResumeDetail> =>
      resumeApi.update(id, data),
    onSuccess: (data: ResumeDetail): void => {
      queryClient.setQueryData<ResumeDetail>(resumeKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: resumeKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      queryClient.invalidateQueries({ queryKey: ["resume", id] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "versions"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "insights"] });
      queryClient.invalidateQueries({ queryKey: dashboardKey });
      toast.success("Title updated", data.title);
    },
    onError: (error: Error): void => {
      toast.error("Couldn't update title", error.message);
    },
  });
}

// Compare two resume versions
export function useDiff(
  id: string | undefined,
  from: string | undefined,
  to: string | undefined,
  mode: DiffMode = "words"
): UseQueryResult<Diff> {
  return useQuery({
    queryKey: ["resumes", "diff", id, from, to, mode],
    queryFn: (): Promise<Diff> =>
      resumeApi.diff(
        requiredId(id, "resume id"),
        requiredId(from, "from version"),
        requiredId(to, "to version"),
        mode
      ),
    enabled: Boolean(id && from && to && from !== to),
  });
}

// Delete a resume
export function useDeleteResume(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (id: string): Promise<void> => resumeApi.remove(id),
    onSuccess: (): void => {
      queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
      queryClient.invalidateQueries({ queryKey: dashboardKey });
      queryClient.invalidateQueries({ queryKey: ["analytics", "versions"] });
      queryClient.invalidateQueries({ queryKey: ["analytics", "insights"] });
      toast.info("Resume deleted");
    },
    onError: (error: Error): void => {
      toast.error("Couldn't delete resume", error.message);
    },
  });
}
