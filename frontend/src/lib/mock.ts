import type {
  ActivityItem,
  Insight,
  KpiData,
  ProfileStat,
  ScoreItem,
  VersionItem,
} from "../services/analytics";
import type { DashboardData } from "../services/dashboard";
import type {
  Analysis,
  Diff,
  Resume,
  ResumeDetail,
  ResumeVersion,
} from "../services/resume";

// Wait a short while to mimic a real network request
export function mockDelay(ms: number = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockScoreSeries: ScoreItem[] = [
  { label: "V1", score: 58, v: 58 },
  { label: "V2", score: 67, v: 67 },
  { label: "V3", score: 74, v: 74 },
  { label: "V4", score: 82, v: 82 },
];

export const mockKpiData: KpiData = {
  spark1: [
    { v: 12 },
    { v: 18 },
    { v: 14 },
    { v: 22 },
    { v: 28 },
    { v: 25 },
    { v: 32 },
  ],
  spark2: [
    { v: 4 },
    { v: 6 },
    { v: 5 },
    { v: 8 },
    { v: 12 },
    { v: 14 },
    { v: 18 },
  ],
  spark3: [
    { v: 20 },
    { v: 18 },
    { v: 16 },
    { v: 12 },
    { v: 10 },
    { v: 8 },
    { v: 6 },
  ],
  spark4: [
    { v: 60 },
    { v: 64 },
    { v: 70 },
    { v: 72 },
    { v: 75 },
    { v: 80 },
    { v: 82 },
  ],
};

export const mockVersions: VersionItem[] = [
  { id: "v1", label: "V1", title: "Upload", score: 58, delta: 0 },
  { id: "v2", label: "V2", title: "Rewrite pass", score: 74, delta: 16 },
  { id: "v3", label: "V3", title: "Polished V3", score: 82, delta: 8 },
];

export const mockActivity: ActivityItem[] = [
  {
    id: "a1",
    type: "analyze",
    title: "Analysis complete on V3",
    subtitle: "ATS score 82 / 100",
    label: "+8 pts",
    at: new Date(Date.now() - 1000 * 60 * 4),
  },
];

export const mockProfileStats: ProfileStat[] = [
  { label: "Resumes", value: 3 },
  { label: "Rewrites", value: 24 },
  { label: "Exports", value: 7 },
];

export const mockInsights: Insight[] = [
  {
    id: "i1",
    title: "Missing quantified results",
    description: "Add numbers to at least three bullet points.",
    score: 62,
    severity: "high",
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
  },
  {
    id: "i2",
    title: "Weak action verbs",
    description: "Replace passive phrasing with strong verbs.",
    score: 74,
    severity: "medium",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
  },
  {
    id: "i3",
    title: "Skills section is short",
    description: "List the tools mentioned in the job description.",
    score: 80,
    severity: "low",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
  },
];

export const mockAllVersions: VersionItem[] = mockVersions;

export const mockHistory: ActivityItem[] = mockActivity;

export const mockDashboard: DashboardData = {
  kpi: mockKpiData,
  scoreSeries: mockScoreSeries,
  versions: mockVersions,
  activity: mockActivity,
  profileStats: mockProfileStats,
};

export const mockResumes: Resume[] = [
  {
    id: "r1",
    title: "Frontend Engineer",
    fileName: "frontend-engineer.pdf",
    score: 82,
    status: "ready",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
  },
  {
    id: "r2",
    title: "React Developer",
    fileName: "react-developer.pdf",
    score: 74,
    status: "ready",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
  },
  {
    id: "r3",
    title: "Fullstack Developer",
    fileName: "fullstack-developer.pdf",
    score: 58,
    status: "draft",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
  },
];

export const mockResumeDetail: ResumeDetail = {
  ...mockResumes[0],
  content:
    "Frontend engineer with 3 years of experience building React applications.",
  skills: ["React", "TypeScript", "Tailwind CSS", "Vite"],
};

export const mockResumeVersion: ResumeVersion = {
  id: "v3",
  resumeId: "r1",
  label: "V3",
  title: "Polished V3",
  content:
    "Frontend engineer with 3 years of experience building accessible React applications.",
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
};

export const mockAnalyses: Analysis[] = [
  {
    id: "an1",
    resumeId: "r1",
    versionId: "v3",
    atsScore: 82,
    summary: "Strong frontend profile, add more quantified results.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
  },
  {
    id: "an2",
    resumeId: "r1",
    versionId: "v2",
    atsScore: 74,
    summary: "Good keywords, weak action verbs.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
  },
];

export const mockDiff: Diff = {
  resumeId: "r1",
  from: "v2",
  to: "v3",
  mode: "words",
  changes: [
    { type: "unchanged", value: "Frontend engineer with 3 years of experience" },
    { type: "removed", value: "building React applications." },
    { type: "added", value: "building accessible React applications." },
  ],
};
