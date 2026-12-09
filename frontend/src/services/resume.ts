// RESUME API — backed by mocks while the backend is offline.
// TO ENABLE THE REAL BACKEND:
//   1. Uncomment each `apiClient.get(...)` line below.
//   2. Delete the mock implementation block underneath.
//   3. Delete the import from "../lib/mock".

// import { apiClient } from "./client";

import {
  mockAnalyses,
  mockDelay,
  mockDiff,
  mockResumeDetail,
  mockResumes,
  mockResumeVersion,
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
  // list: () => apiClient.get<ResumeListResponse>("/resumes").then((r) => r.data),
  list: async (): Promise<ResumeListResponse> => {
    await mockDelay();
    return { resumes: mockResumes };
  },

  // get: (id) => apiClient.get<ResumeDetail>(`/resumes/${id}`).then((r) => r.data),
  get: async (id: string): Promise<ResumeDetail> => {
    await mockDelay();
    return { ...mockResumeDetail, id };
  },

  // getVersion: (id, versionId) =>
  //   apiClient.get<ResumeVersionResponse>(`/resumes/${id}/versions/${versionId}`).then((r) => r.data),
  getVersion: async (
    id: string,
    versionId: string
  ): Promise<ResumeVersionResponse> => {
    await mockDelay();
    return {
      version: { ...mockResumeVersion, id: versionId, resumeId: id },
    };
  },

  // analysisForVersion: (id, versionId) =>
  //   apiClient.get<AnalysisResponse>(`/resumes/${id}/versions/${versionId}/analysis`).then((r) => r.data),
  analysisForVersion: async (
    id: string,
    versionId: string
  ): Promise<AnalysisResponse> => {
    await mockDelay();
    return {
      analysis: { ...mockAnalyses[0], resumeId: id, versionId },
    };
  },

  // analyses: (id) => apiClient.get<AnalysesResponse>(`/resumes/${id}/analyses`).then((r) => r.data),
  analyses: async (id: string): Promise<AnalysesResponse> => {
    await mockDelay();
    return {
      analyses: mockAnalyses.map((analysis) => ({
        ...analysis,
        resumeId: id,
      })),
    };
  },

  // upload: (file, title) =>
  //   apiClient.post<UploadResponse>("/resumes/upload", { file, title }).then((r) => r.data),
  upload: async (file: File, title: string): Promise<UploadResponse> => {
    await mockDelay();
    return {
      resume: { ...mockResumes[0], title, fileName: file.name },
    };
  },

  // analyze: (id, data) => apiClient.post<AnalysisResponse>(`/resumes/${id}/analyze`, data).then((r) => r.data),
  analyze: async (
    id: string,
    data: AnalyzePayload
  ): Promise<AnalysisResponse> => {
    await mockDelay();

    const versionId = data.versionId
      ? data.versionId
      : mockAnalyses[0].versionId;

    return {
      analysis: {
        ...mockAnalyses[0],
        resumeId: id,
        versionId,
      },
    };
  },

  // rewrite: (id, data) => apiClient.post<RewriteResponse>(`/resumes/${id}/rewrite`, data).then((r) => r.data),
  rewrite: async (
    id: string,
    data: RewritePayload
  ): Promise<RewriteResponse> => {
    await mockDelay();

    const versionId = data.versionId ? data.versionId : "v4";

    return {
      appliedCount: 3,
      version: {
        ...mockResumeVersion,
        id: versionId,
        resumeId: id,
      },
    };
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

  // update: (id, data) => apiClient.patch<ResumeDetail>(`/resumes/${id}`, data).then((r) => r.data),
  update: async (
    id: string,
    data: UpdateResumePayload
  ): Promise<ResumeDetail> => {
    await mockDelay();

    return {
      ...mockResumeDetail,
      ...data,
      id,
      updatedAt: new Date(),
    };
  },

  // remove: (id) => apiClient.delete(`/resumes/${id}`).then(() => undefined),
  remove: async (id: string): Promise<void> => {
    await mockDelay();

    const index = mockResumes.findIndex((resume) => resume.id === id);

    if (index >= 0) {
      mockResumes.splice(index, 1);
    }
  },
};
