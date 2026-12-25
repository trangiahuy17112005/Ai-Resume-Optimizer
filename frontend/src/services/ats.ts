// ATS job matching API backed by the real backend.

import { apiClient } from "./client";

export interface JobMatch {
  id: string;
  resumeId: string;
  versionId: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  matchScore: number;
  matchingKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  createdAt: Date;
}

export interface CreateJobMatchPayload {
  resumeId: string;
  versionId?: string;
  jobTitle?: string;
  companyName?: string;
  jobDescription: string;
}

export interface JobMatchResponse {
  match: JobMatch;
}

export interface JobMatchesResponse {
  matches: JobMatch[];
}

export const atsApi = {
  match: (payload: CreateJobMatchPayload): Promise<JobMatchResponse> =>
    apiClient
      .post<JobMatchResponse>("/ats/match", payload)
      .then((response) => response.data),

  listMatches: (resumeId?: string): Promise<JobMatchesResponse> =>
    apiClient
      .get<JobMatchesResponse>("/ats/matches", {
        params: resumeId ? { resumeId } : {},
      })
      .then((response) => response.data),

  removeMatch: (id: string): Promise<void> =>
    apiClient.delete(`/ats/matches/${id}`).then(() => undefined),
};
