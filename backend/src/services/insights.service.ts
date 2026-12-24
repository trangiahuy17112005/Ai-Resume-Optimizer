import { Resume } from "../models/Resume";
import { ResumeAnalysis } from "../models/ResumeAnalysis";
import type { AnalysisSeverity } from "../models/ResumeAnalysis";

export interface ScoreTrendPoint {
  at: Date;
  score: number;
  resumeTitle: string;
}

export interface BestScore {
  value: number;
  resumeTitle: string;
}

export interface KeywordCount {
  keyword: string;
  count: number;
}

export interface IssueFrequency {
  title: string;
  severity: AnalysisSeverity;
  count: number;
}

export interface ResumeInsightRow {
  resumeId: string;
  title: string;
  latestScore: number;
  bestScore: number;
  improvement: number;
  analysesCount: number;
}

export interface InsightsData {
  empty: boolean;
  averageScore: number;
  bestScore: BestScore;
  totalAnalyses: number;
  scoreTrend: ScoreTrendPoint[];
  topIssues: IssueFrequency[];
  topMissingKeywords: KeywordCount[];
  topPresentKeywords: KeywordCount[];
  resumePerformance: ResumeInsightRow[];
}

// Return the default payload used when the user has no analyses yet.
function emptyInsights(): InsightsData {
  return {
    empty: true,
    averageScore: 0,
    bestScore: { value: 0, resumeTitle: "" },
    totalAnalyses: 0,
    scoreTrend: [],
    topIssues: [],
    topMissingKeywords: [],
    topPresentKeywords: [],
    resumePerformance: [],
  };
}

// Count keywords case-insensitively while keeping the first display form.
function countKeywords(values: string[]): KeywordCount[] {
  const counts = new Map<string, KeywordCount>();

  for (const rawValue of values) {
    const keyword = rawValue.trim();
    if (!keyword) {
      continue;
    }

    const key = keyword.toLowerCase();
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { keyword, count: 1 });
    }
  }

  return Array.from(counts.values()).sort((left, right) => {
    if (right.count !== left.count) {
      return right.count - left.count;
    }

    return left.keyword.localeCompare(right.keyword);
  });
}

// Aggregate an analysis for issue-frequency and keyword counting.
interface AnalysisRecord {
  resumeId: string;
  atsScore: number;
  createdAt: Date;
  issues: { title: string; severity: AnalysisSeverity }[];
  keywordsPresent: string[];
  keywordsMissing: string[];
}

// Aggregate issue occurrences by title and severity.
function countIssues(analyses: AnalysisRecord[]): IssueFrequency[] {
  const counts = new Map<string, IssueFrequency>();

  for (const analysis of analyses) {
    for (const issue of analysis.issues) {
      const title = issue.title.trim();
      if (!title) {
        continue;
      }

      const key = `${title.toLowerCase()}::${issue.severity}`;
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, {
          title,
          severity: issue.severity,
          count: 1,
        });
      }
    }
  }

  return Array.from(counts.values()).sort((left, right) => {
    if (right.count !== left.count) {
      return right.count - left.count;
    }

    if (left.title !== right.title) {
      return left.title.localeCompare(right.title);
    }

    return left.severity.localeCompare(right.severity);
  });
}

// Build per-resume performance rows from chronologically ordered analyses.
function buildResumePerformance(
  analyses: AnalysisRecord[],
  resumeTitleMap: Map<string, string>
): ResumeInsightRow[] {
  const grouped = new Map<string, AnalysisRecord[]>();

  for (const analysis of analyses) {
    const existing = grouped.get(analysis.resumeId);
    if (existing) {
      existing.push(analysis);
    } else {
      grouped.set(analysis.resumeId, [analysis]);
    }
  }

  const rows: ResumeInsightRow[] = [];

  for (const [resumeId, items] of grouped.entries()) {
    const title = resumeTitleMap.get(resumeId);
    if (title === undefined) {
      continue;
    }

    const first = items[0];
    const latest = items[items.length - 1];
    let bestScore = first.atsScore;
    for (const item of items) {
      if (item.atsScore > bestScore) {
        bestScore = item.atsScore;
      }
    }

    rows.push({
      resumeId,
      title,
      latestScore: latest.atsScore,
      bestScore,
      improvement: latest.atsScore - first.atsScore,
      analysesCount: items.length,
    });
  }

  return rows.sort((left, right) => {
    if (right.latestScore !== left.latestScore) {
      return right.latestScore - left.latestScore;
    }

    return left.title.localeCompare(right.title);
  });
}

// Aggregate real analysis history into insights and trend summaries.
export async function getInsights(userId: string): Promise<InsightsData> {
  const [resumes, rawAnalyses] = await Promise.all([
    Resume.find({ userId }).select("_id title").lean(),
    ResumeAnalysis.find({ userId })
      .sort({ createdAt: 1, _id: 1 })
      .select(
        "resumeId atsScore issues keywordsPresent keywordsMissing createdAt"
      )
      .lean(),
  ]);

  if (rawAnalyses.length === 0) {
    return emptyInsights();
  }

  const resumeTitleMap = new Map<string, string>();
  for (const resume of resumes) {
    resumeTitleMap.set(resume._id.toString(), resume.title);
  }

  const analyses: AnalysisRecord[] = [];
  for (const analysis of rawAnalyses) {
    const resumeId = analysis.resumeId.toString();
    const title = resumeTitleMap.get(resumeId);
    if (title === undefined) {
      continue;
    }

    analyses.push({
      resumeId,
      atsScore: analysis.atsScore,
      createdAt: analysis.createdAt,
      issues: analysis.issues.map((issue) => ({
        title: issue.title,
        severity: issue.severity,
      })),
      keywordsPresent: analysis.keywordsPresent,
      keywordsMissing: analysis.keywordsMissing,
    });
  }

  if (analyses.length === 0) {
    return emptyInsights();
  }

  let totalScore = 0;
  let bestScore = analyses[0];
  const scoreTrend: ScoreTrendPoint[] = [];
  const presentKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const analysis of analyses) {
    const resumeTitle = resumeTitleMap.get(analysis.resumeId) || "";
    totalScore += analysis.atsScore;

    if (analysis.atsScore > bestScore.atsScore) {
      bestScore = analysis;
    }

    scoreTrend.push({
      at: analysis.createdAt,
      score: analysis.atsScore,
      resumeTitle,
    });
    presentKeywords.push(...analysis.keywordsPresent);
    missingKeywords.push(...analysis.keywordsMissing);
  }

  return {
    empty: false,
    averageScore: Math.round(totalScore / analyses.length),
    bestScore: {
      value: bestScore.atsScore,
      resumeTitle: resumeTitleMap.get(bestScore.resumeId) || "",
    },
    totalAnalyses: analyses.length,
    scoreTrend,
    topIssues: countIssues(analyses),
    topMissingKeywords: countKeywords(missingKeywords),
    topPresentKeywords: countKeywords(presentKeywords),
    resumePerformance: buildResumePerformance(analyses, resumeTitleMap),
  };
}
