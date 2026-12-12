import type {
  ActivityItem,
  HistoryData,
  InsightsData,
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

export interface MockAccount {
  password: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    role: "user" | "admin";
  };
}

export const mockAccount: MockAccount = {
  password: "Mock123!",
  user: {
    id: "user_1",
    name: "Alex Carter",
    email: "alex@timetoprogram.com",
    role: "user",
  },
};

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
  {
    id: "v1",
    label: "V1",
    title: "Upload",
    score: 58,
    delta: 0,
    resumeId: "r1",
    resumeTitle: "Frontend Engineer",
    sourceType: "upload",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
  },
  {
    id: "v2",
    label: "V2",
    title: "Rewrite pass",
    score: 74,
    delta: 16,
    resumeId: "r1",
    resumeTitle: "Frontend Engineer",
    sourceType: "rewrite",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36),
  },
  {
    id: "v3",
    label: "V3",
    title: "Polished V3",
    score: 82,
    delta: 8,
    resumeId: "r1",
    resumeTitle: "Frontend Engineer",
    sourceType: "rewrite",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
  },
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
  {
    id: "a2",
    type: "rewrite",
    title: "5 bullets rewritten",
    subtitle: "Applied to Experience section",
    label: "V3 created",
    at: new Date(Date.now() - 1000 * 60 * 28),
  },
  {
    id: "a3",
    type: "upload",
    title: "Resume_2026.pdf uploaded",
    subtitle: "Parsed 3 sections, 18 bullets",
    label: "V1",
    at: new Date(Date.now() - 1000 * 60 * 60 * 6),
  },
  {
    id: "a4",
    type: "export",
    title: "Exported as PDF",
    subtitle: "Polished V3 — 2 pages",
    label: "Export",
    at: new Date(Date.now() - 1000 * 60 * 60 * 24),
  },
];

export const mockProfileStats: ProfileStat[] = [
  { label: "Resumes", value: 3 },
  { label: "Rewrites", value: 24 },
  { label: "Exports", value: 7 },
];

export const mockInsights: InsightsData = {
  empty: false,
  averageScore: 76,
  bestScore: { value: 86, resumeTitle: "Senior Frontend Engineer - Stripe" },
  totalAnalyses: 5,
  scoreTrend: [
    {
      at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
      score: 62,
      resumeTitle: "Senior Frontend Engineer - Stripe",
    },
    {
      at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
      score: 78,
      resumeTitle: "Senior Frontend Engineer - Stripe",
    },
    {
      at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
      score: 86,
      resumeTitle: "Senior Frontend Engineer - Stripe",
    },
    {
      at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
      score: 74,
      resumeTitle: "React Developer",
    },
    {
      at: new Date(Date.now() - 1000 * 60 * 60 * 24),
      score: 80,
      resumeTitle: "Fullstack Developer",
    },
  ],
  topIssues: [
    { title: "Missing quantified results", severity: "high", count: 7 },
    { title: "Weak action verbs", severity: "medium", count: 5 },
    { title: "Skills section is short", severity: "low", count: 3 },
  ],
  topMissingKeywords: [
    { keyword: "TypeScript", count: 6 },
    { keyword: "GraphQL", count: 4 },
    { keyword: "CI/CD", count: 3 },
    { keyword: "Unit testing", count: 2 },
  ],
  topPresentKeywords: [
    { keyword: "React", count: 9 },
    { keyword: "JavaScript", count: 8 },
    { keyword: "CSS", count: 7 },
    { keyword: "REST", count: 5 },
  ],
  resumePerformance: [
    {
      resumeId: "r1",
      title: "Frontend Engineer",
      latestScore: 86,
      bestScore: 86,
      improvement: 24,
      analysesCount: 3,
    },
    {
      resumeId: "r2",
      title: "React Developer",
      latestScore: 74,
      bestScore: 78,
      improvement: 12,
      analysesCount: 1,
    },
    {
      resumeId: "r3",
      title: "Fullstack Developer",
      latestScore: 58,
      bestScore: 58,
      improvement: 0,
      analysesCount: 1,
    },
  ],
};

export const mockAllVersions: VersionItem[] = mockVersions;

export const mockHistory: HistoryData = {
  events: mockActivity,
  totals: {
    all: mockActivity.length,
    upload: mockActivity.filter((event) => event.type === "upload").length,
    analyze: mockActivity.filter((event) => event.type === "analyze").length,
    rewrite: mockActivity.filter((event) => event.type === "rewrite").length,
  },
};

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

export const mockResumeVersions: ResumeVersion[] = [
  {
    id: "v1",
    resumeId: "r1",
    label: "V1",
    title: "Upload",
    content:
      "Frontend engineer with 3 years of experience building React applications.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
  },
  {
    id: "v2",
    resumeId: "r1",
    label: "V2",
    title: "Rewrite pass",
    content:
      "Frontend engineer with 3 years of experience building accessible React applications.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36),
  },
  {
    id: "v3",
    resumeId: "r1",
    label: "V3",
    title: "Polished V3",
    content:
      "Frontend engineer with 3 years of experience building accessible, performant React applications.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    parsedSections: {
      basics: {
        name: "Alex Carter",
        title: "Frontend Engineer",
        email: "alex@example.com",
        phone: "+1 555 0100",
        location: "San Francisco, CA",
        links: [{ label: "github.com/alexcarter" }],
      },
      summary:
        "Frontend engineer focused on accessible, performant React applications.",
      experience: [
        { role: "Frontend Engineer", company: "Stripe", period: "2023 — Now" },
        { role: "UI Engineer", company: "Vercel", period: "2021 — 2023" },
      ],
      education: [{ degree: "B.Sc. Computer Science", school: "UC Berkeley" }],
      skills: ["React", "TypeScript", "Tailwind CSS", "Vite", "Testing"],
      projects: [{ name: "Design System", tech: ["React", "Storybook"] }],
      certifications: [{ name: "AWS Cloud Practitioner", year: "2024" }],
      languages: ["English", "Vietnamese"],
      interests: ["Open source", "Typography"],
    },
  },
];

export const mockResumeDetail: ResumeDetail = {
  ...mockResumes[0],
  content:
    "Frontend engineer with 3 years of experience building React applications.",
  skills: ["React", "TypeScript", "Tailwind CSS", "Vite"],
  versions: mockResumeVersions,
  currentVersionId: "v3",
};

export const mockResumeVersion: ResumeVersion = mockResumeVersions[2];

export const mockAnalyses: Analysis[] = [
  {
    id: "an1",
    resumeId: "r1",
    versionId: "v3",
    atsScore: 82,
    summary: "Strong frontend profile, add more quantified results.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
    model: "gemini-2.0-flash",
    scoreBreakdown: { keywords: 22, formatting: 20, impact: 18, clarity: 22 },
    issues: [
      {
        title: "Missing quantified results",
        severity: "high",
        explanation: "Most bullets describe actions without measurable impact.",
        fix: "Add numbers, percentages, or scope to each bullet.",
      },
      {
        title: "Weak action verbs",
        severity: "medium",
        explanation: "Several bullets start with passive phrasing.",
        fix: "Lead with strong verbs like Led, Shipped, Reduced.",
      },
      {
        title: "Skills section is short",
        severity: "low",
        explanation: "Only a handful of skills are listed.",
        fix: "Group 12–16 relevant skills by category.",
      },
    ],
    strengths: [
      "Clear, scannable section structure",
      "Strong coverage of core React keywords",
      "Consistent formatting across roles",
    ],
    keywordsPresent: ["React", "TypeScript", "CSS", "REST"],
    keywordsMissing: ["GraphQL", "CI/CD", "Unit testing"],
    bulletRewrites: [
      {
        id: "b1",
        section: "Experience",
        original: "Built features for the dashboard.",
        rewritten: "Shipped 12 dashboard features that cut load time by 38%.",
        rationale: "Adds scope and a measurable outcome.",
      },
      {
        id: "b2",
        section: "Experience",
        original: "Worked on the design system.",
        rewritten:
          "Led a 40-component design system adopted by 5 product teams.",
        rationale: "Shows ownership and breadth of impact.",
      },
    ],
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