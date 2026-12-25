import type { InterviewSessionType } from "../services/interviews";

export interface InterviewSessionTypeOption {
  value: InterviewSessionType;
  label: string;
  description: string;
}

export const INTERVIEW_SESSION_TYPES: InterviewSessionTypeOption[] = [
  {
    value: "technical",
    label: "Technical",
    description: "Skills, projects, system design, and problem solving",
  },
  {
    value: "hr",
    label: "HR / Behavioral",
    description: "Motivation, teamwork, conflict, and career goals",
  },
];

export function interviewSessionTypeLabel(
  sessionType: InterviewSessionType
): string {
  return sessionType === "hr" ? "HR / Behavioral" : "Technical";
}
