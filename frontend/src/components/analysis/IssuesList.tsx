import { useState } from "react";
import type { ReactElement } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, ChevronDown } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/Card";
import { Badge } from "../ui/Badge";
import { cn } from "../../lib/utils";

type IssueSeverity = "low" | "medium" | "high";

interface Issue {
  title: string;
  severity: IssueSeverity;
  explanation: string;
  fix?: string;
}

interface IssueItemProps {
  issue: Issue;
}

interface IssuesListProps {
  issues: Issue[];
}

interface SeverityToneMap {
  low: "neutral";
  medium: "warning";
  high: "danger";
}

const SEV_TONE: SeverityToneMap = {
  low: "neutral",
  medium: "warning",
  high: "danger",
};

function IssueItem({ issue }: IssueItemProps): ReactElement {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <button
      onClick={() => setOpen((v) => !v)}
      className="w-full text-left rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-2)]/80 border border-[var(--border)] p-4 transition-colors"
    >
      <div className="flex items-start gap-3">
        <div className="h-8 w-8 rounded-xl bg-[var(--surface)] flex items-center justify-center shrink-0 text-[var(--ink-muted)]">
          <AlertCircle size={14} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3">
            <div className="font-medium text-sm text-[var(--ink)]">
              {issue.title}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge tone={SEV_TONE[issue.severity]}>
                {issue.severity}
              </Badge>
              <ChevronDown
                size={14}
                className={cn(
                  "text-[var(--ink-muted)] transition-transform",
                  open && "rotate-180"
                )}
              />
            </div>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="text-xs text-[var(--ink-muted)] mt-2">
                  {issue.explanation}
                </div>
                {issue.fix && (
                  <div className="mt-2 text-xs rounded-xl bg-[var(--accent-soft)] text-[var(--accent-strong)] px-3 py-2">
                    <strong className="font-semibold">Fix:</strong> {issue.fix}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </button>
  );
}

export function IssuesList({ issues }: IssuesListProps): ReactElement {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-base">Top Issues</CardTitle>
          <CardDescription className="mt-1">
            What to fix first, ranked by impact
          </CardDescription>
        </div>
        <Badge tone="neutral">{issues.length}</Badge>
      </CardHeader>
      <div className="space-y-2">
        {issues.map((issue, index) => (
          <IssueItem key={index} issue={issue} />
        ))}
      </div>
    </Card>
  );
}
