// Cover letter generation, editing, improvement, and export API.

import { apiClient } from "./client";

export type CoverLetterTone = "professional" | "formal" | "creative";

export interface CoverLetter {
  id: string;
  resumeId: string;
  versionId: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  tone: CoverLetterTone;
  content: string;
  keyHighlights: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCoverLetterPayload {
  resumeId: string;
  versionId?: string;
  jobTitle: string;
  companyName: string;
  jobDescription?: string;
  tone?: CoverLetterTone;
}

export interface UpdateCoverLetterPayload {
  content?: string;
  jobTitle?: string;
  companyName?: string;
  tone?: CoverLetterTone;
}

export interface ImproveCoverLetterPayload {
  instruction?: string;
}

export interface CoverLetterResponse {
  coverLetter: CoverLetter;
}

export interface CoverLettersResponse {
  coverLetters: CoverLetter[];
}

export const coverLetterApi = {
  create: (
    payload: CreateCoverLetterPayload
  ): Promise<CoverLetterResponse> =>
    apiClient
      .post<CoverLetterResponse>("/cover-letters", payload)
      .then((response) => response.data),

  list: (): Promise<CoverLettersResponse> =>
    apiClient
      .get<CoverLettersResponse>("/cover-letters")
      .then((response) => response.data),

  get: (id: string): Promise<CoverLetterResponse> =>
    apiClient
      .get<CoverLetterResponse>(`/cover-letters/${id}`)
      .then((response) => response.data),

  update: (
    id: string,
    payload: UpdateCoverLetterPayload
  ): Promise<CoverLetterResponse> =>
    apiClient
      .patch<CoverLetterResponse>(`/cover-letters/${id}`, payload)
      .then((response) => response.data),

  improve: (
    id: string,
    payload: ImproveCoverLetterPayload
  ): Promise<CoverLetterResponse> =>
    apiClient
      .post<CoverLetterResponse>(`/cover-letters/${id}/improve`, payload)
      .then((response) => response.data),

  remove: (id: string): Promise<void> =>
    apiClient.delete(`/cover-letters/${id}`).then(() => undefined),

  exportDocx: (id: string): Promise<Blob> =>
    apiClient
      .get<Blob>(`/cover-letters/${id}/export`, {
        params: { format: "docx" },
        responseType: "blob",
      })
      .then((response) => response.data),
};
