// Interview prep session API: question generation, answers, AI feedback, and stats.

import { apiClient } from "./client";

export type InterviewSessionType = "technical" | "hr";
export type InterviewSessionStatus = "in_progress" | "completed";

export interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  purpose: string;
  answerOutline: string;
}

export interface InterviewAnswer {
  questionId: string;
  answer: string;
  feedback: string;
  score: number | null;
}

export interface InterviewSession {
  id: string;
  resumeId: string;
  versionId: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  sessionType: InterviewSessionType;
  status: InterviewSessionStatus;
  questions: InterviewQuestion[];
  answers: InterviewAnswer[];
  overallScore: number | null;
  strengths: string[];
  weaknesses: string[];
  generalTips: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InterviewStats {
  totalSessions: number;
  completedSessions: number;
  averageScore: number;
}

export interface InterviewAnswerInput {
  questionId: string;
  answer: string;
}

export interface CreateInterviewPayload {
  resumeId: string;
  versionId?: string;
  jobTitle: string;
  companyName?: string;
  jobDescription?: string;
  sessionType: InterviewSessionType;
}

export interface SubmitInterviewAnswersPayload {
  answers: InterviewAnswerInput[];
}

export interface InterviewSessionResponse {
  session: InterviewSession;
}

export interface InterviewSessionsResponse {
  sessions: InterviewSession[];
}

export const interviewApi = {
  create: (
    payload: CreateInterviewPayload
  ): Promise<InterviewSessionResponse> =>
    apiClient
      .post<InterviewSessionResponse>("/interviews", payload)
      .then((response) => response.data),

  list: (): Promise<InterviewSessionsResponse> =>
    apiClient
      .get<InterviewSessionsResponse>("/interviews")
      .then((response) => response.data),

  stats: (): Promise<InterviewStats> =>
    apiClient
      .get<InterviewStats>("/interviews/stats")
      .then((response) => response.data),

  get: (id: string): Promise<InterviewSessionResponse> =>
    apiClient
      .get<InterviewSessionResponse>(`/interviews/${id}`)
      .then((response) => response.data),

  submitAnswers: (
    id: string,
    payload: SubmitInterviewAnswersPayload
  ): Promise<InterviewSessionResponse> =>
    apiClient
      .post<InterviewSessionResponse>(`/interviews/${id}/answers`, payload)
      .then((response) => response.data),

  complete: (id: string): Promise<InterviewSessionResponse> =>
    apiClient
      .post<InterviewSessionResponse>(`/interviews/${id}/complete`)
      .then((response) => response.data),

  remove: (id: string): Promise<void> =>
    apiClient.delete(`/interviews/${id}`).then(() => undefined),
};
