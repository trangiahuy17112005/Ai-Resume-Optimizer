// Resume CRUD/upload/diff use the real backend.

import { apiClient } from "./client";

export type DiffMode = "words" | "lines";
export type ResumeFormatFilter = "all" | "pdf" | "docx";
export type ResumeSortOption = "newest" | "oldest" | "title";

export interface LatestAnalysisSummary {
  id: string;
  atsScore: number;
  createdAt: Date;
}

export interface Resume {
  id: string;
  title: string;
  fileName: string;
  fileType?: "pdf" | "docx";
  score: number;
  status: "draft" | "analyzing" | "ready" | "failed";
  latestVersionNumber?: number;
  latestAnalysis?: LatestAnalysisSummary | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ParsedLink {
  label: string;
  url?: string;
}

export interface ParsedBasics {
  name?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
  links?: ParsedLink[];
}

export interface ParsedExperience {
  role: string;
  company?: string;
  period?: string;
  location?: string;
  bullets?: string[];
}

export interface ParsedEducation {
  degree: string;
  school?: string;
  period?: string;
  location?: string;
  details?: string;
}

export interface ParsedProject {
  name: string;
  tech?: string[];
  period?: string;
  date?: string;
  bullets?: string[];
  description?: string;
  link?: string;
  url?: string;
  links?: ParsedLink[];
}

export interface ParsedCertification {
  name: string;
  year?: string;
  issuer?: string;
}

export interface ParsedSections {
  basics?: ParsedBasics;
  summary?: string;
  experience?: ParsedExperience[];
  education?: ParsedEducation[];
  skills?: string[];
  projects?: ParsedProject[];
  certifications?: ParsedCertification[];
  languages?: string[];
  interests?: string[];
}

export interface ScoreBreakdownScores {
  keywords: number;
  formatting: number;
  impact: number;
  clarity: number;
}

export interface AnalysisIssue {
  title: string;
  severity: "low" | "medium" | "high";
  explanation: string;
  fix?: string;
}

export interface BulletRewrite {
  id: string;
  section?: string;
  original: string;
  rewritten: string;
  rationale?: string;
}

export interface ResumeDetail extends Resume {
  content: string;
  skills: string[];
  versions?: ResumeVersion[];
  currentVersionId?: string;
}

export interface ResumeVersion {
  id: string;
  resumeId: string;
  label: string;
  title: string;
  content: string;
  createdAt: Date;
  parsedSections?: ParsedSections;
}

export interface Analysis {
  id: string;
  resumeId: string;
  versionId: string;
  atsScore: number;
  summary: string;
  createdAt: Date;
  model?: string;
  scoreBreakdown?: ScoreBreakdownScores;
  issues?: AnalysisIssue[];
  strengths?: string[];
  keywordsPresent?: string[];
  keywordsMissing?: string[];
  bulletRewrites?: BulletRewrite[];
  targetRole?: string;
}

export interface DiffChange {
  type: "added" | "removed" | "unchanged";
  value: string;
}

export interface Diff {
  resumeId: string;
  from: string;
  to: string;
  mode: DiffMode;
  changes: DiffChange[];
}

export interface ResumeListResponse {
  resumes: Resume[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ResumeVersionResponse {
  version: ResumeVersion;
}

export interface AnalysisResponse {
  analysis: Analysis;
}

export interface AnalysesResponse {
  analyses: Analysis[];
}

export interface UploadResponse {
  resume?: Resume;
}

export interface RewriteResponse {
  appliedCount?: number;
  version?: ResumeVersion;
}

export interface UpdateResumePayload {
  title?: string;
  content?: string;
}

export interface AnalyzePayload {
  versionId?: string;
  targetRole?: string;
}

export interface RewritePayload {
  versionId?: string;
  analysisId?: string;
  rewriteIds?: string[];
}

export const resumeApi = {
  list: (
    page = 1,
    limit = 6,
    fileType: ResumeFormatFilter = "all",
    sortBy: ResumeSortOption = "newest",
    search = ""
  ): Promise<ResumeListResponse> =>
    apiClient
      .get<ResumeListResponse>("/resumes", {
        params: { page, limit, fileType, sortBy, search },
      })
      .then((r) => r.data),

  get: (id: string): Promise<ResumeDetail> =>
    apiClient.get<ResumeDetail>(`/resumes/${id}`).then((r) => r.data),

  getVersion: (
    id: string,
    versionId: string
  ): Promise<ResumeVersionResponse> =>
    apiClient
      .get<ResumeVersionResponse>(`/resumes/${id}/versions/${versionId}`)
      .then((r) => r.data),

  analysisForVersion: (
    id: string,
    versionId: string
  ): Promise<AnalysisResponse> =>
    apiClient
      .get<AnalysisResponse>(`/resumes/${id}/versions/${versionId}/analysis`)
      .then((r) => r.data),

  analyses: (id: string): Promise<AnalysesResponse> =>
    apiClient.get<AnalysesResponse>(`/resumes/${id}/analyses`).then((r) => r.data),

  upload: (file: File, title: string): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);

    if (title.trim().length > 0) {
      formData.append("title", title.trim());
    }

    return apiClient
      .post<UploadResponse>("/resumes/upload", formData)
      .then((r) => r.data);
  },

  analyze: (id: string, data: AnalyzePayload): Promise<AnalysisResponse> => {
    return apiClient
      .post<AnalysisResponse>(`/resumes/${id}/analyze`, data)
      .then((r) => r.data);
  },

  rewrite: (id: string, data: RewritePayload): Promise<RewriteResponse> => {
    return apiClient
      .post<RewriteResponse>(`/resumes/${id}/rewrite`, data)
      .then((r) => r.data);
  },

  logExport: (id: string, versionId: string, format: "pdf"): Promise<void> =>
    apiClient
      .post(`/resumes/${id}/versions/${versionId}/export-events`, { format })
      .then(() => undefined),

  exportDocx: (id: string, versionId: string): Promise<Blob> =>
    apiClient
      .get<Blob>(`/resumes/${id}/versions/${versionId}/export`, {
        params: { format: "docx" },
        responseType: "blob",
      })
      .then((r) => r.data),

  diff: (
    id: string,
    from: string,
    to: string,
    mode: DiffMode
  ): Promise<Diff> =>
    apiClient
      .get<Diff>(`/resumes/${id}/diff`, {
        params: { from, to, mode },
      })
      .then((r) => r.data),

  update: (id: string, data: UpdateResumePayload): Promise<ResumeDetail> =>
    apiClient.patch<ResumeDetail>(`/resumes/${id}`, data).then((r) => r.data),

  remove: (id: string): Promise<void> =>
    apiClient.delete(`/resumes/${id}`).then(() => undefined),
};
