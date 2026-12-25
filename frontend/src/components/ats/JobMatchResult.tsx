import { Lightbulb } from "lucide-react";
import type { ReactElement } from "react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/Card";
import { MatchScoreGauge } from "./MatchScoreGauge";
import { KeywordChips } from "../analysis/KeywordChips";
import type { JobMatch } from "../../services/ats";

interface JobMatchResultProps {
  match: JobMatch;
}

export function JobMatchResult({ match }: JobMatchResultProps): ReactElement {
  const trimmedTitle = match.jobTitle.trim();
  const displayTitle = trimmedTitle.length > 0 ? trimmedTitle : "Untitled role";
  const trimmedCompany = match.companyName.trim();
  const suggestions = match.suggestions ? match.suggestions : [];

  return (
    <div className="space-y-4">
      <MatchScoreGauge
        score={match.matchScore}
        jobTitle={displayTitle}
        companyName={trimmedCompany}
      />

      <KeywordChips
        present={match.matchingKeywords}
        missing={match.missingKeywords}
      />

      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-base">Tailoring suggestions</CardTitle>
            <CardDescription className="mt-1">
              Concrete edits to align this resume with the job description
            </CardDescription>
          </div>
        </CardHeader>

        {suggestions.length === 0 ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-xs text-[var(--ink-muted)]">
            <Lightbulb size={14} className="shrink-0 mt-0.5" />
            <span>
              No extra suggestions — the resume already covers the key points
              from this job description.
            </span>
          </div>
        ) : (
          <ol className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="h-6 w-6 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[11px] font-semibold tabular flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <p className="text-sm text-[var(--ink)] leading-relaxed">
                  {suggestion}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}
