// Resume CRUD/upload uses the real backend; diff/create stay mocked until their
// phases are implemented.

import { apiClient } from "./client";
import {
  mockDelay,
  mockDiff,
  mockResumeDetail,
  mockResumes,
} from "../lib/mock";

export type DiffMode = "words" | "lines";

export interface Resume {
  id: string;
  title: string;
  fileName: string;
  score: number;
  status: "draft" | "analyzing" | "ready" | "failed";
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
}

export interface ParsedEducation {
  degree: string;
  school?: string;
}

export interface ParsedProject {
  name: string;
  tech?: string[];
}

export interface ParsedCertification {
  name: string;
  year?: string;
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

export interface CreateResumePayload {
  title: string;
  fileName: string;
  content: string;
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
  list: (): Promise<ResumeListResponse> =>
    apiClient.get<ResumeListResponse>("/resumes").then((r) => r.data),

  get: (id: string): Promise<ResumeDetail> =>
    apiClient.get<ResumeDetail>(`/resumes/${id}`).then((r) => r.data),

  getVersion: (
    id: string,
    versionId: string
  ): Promise<ResumeVersionResponse> =>
    apiClient
      .get<ResumeVersionResponse>(`/resumes/${id}/versions/${versionId}`)
      .then((r) => r.data),

  // No fake analysis data until the analysis phase is implemented.
  analysisForVersion: (
    id: string,
    versionId: string
  ): Promise<AnalysisResponse> => {
    void id;
    void versionId;
    return Promise.reject(new Error("No analysis yet for this version"));
  },

  analyses: (id: string): Promise<AnalysesResponse> => {
    void id;
    return Promise.resolve({ analyses: [] });
  },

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

  // AI analysis and rewrites arrive in a later phase.
  analyze: (id: string, data: AnalyzePayload): Promise<AnalysisResponse> => {
    void id;
    void data;
    return Promise.reject(new Error("AI analysis is not available yet"));
  },

  rewrite: (id: string, data: RewritePayload): Promise<RewriteResponse> => {
    void id;
    void data;
    return Promise.reject(new Error("AI rewrite is not available yet"));
  },

  // diff: (id, from, to, mode) =>
  //   apiClient.get<Diff>(`/resumes/${id}/diff`, { params: { from, to, mode } }).then((r) => r.data),
  diff: async (
    id: string,
    from: string,
    to: string,
    mode: DiffMode
  ): Promise<Diff> => {
    await mockDelay();
    return { ...mockDiff, resumeId: id, from, to, mode };
  },

  // create: (data) => apiClient.post<ResumeDetail>("/resumes", data).then((r) => r.data),
  create: async (data: CreateResumePayload): Promise<ResumeDetail> => {
    await mockDelay();

    return {
      ...mockResumeDetail,
      ...data,
      id: `r${mockResumes.length + 1}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  },

  update: (id: string, data: UpdateResumePayload): Promise<ResumeDetail> =>
    apiClient.patch<ResumeDetail>(`/resumes/${id}`, data).then((r) => r.data),

  remove: (id: string): Promise<void> =>
    apiClient.delete(`/resumes/${id}`).then(() => undefined),
};
