import type { ReactElement } from "react";
import { CheckCircle2 } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/Card";
import { Badge } from "../ui/Badge";

interface StrengthsListProps {
  strengths: string[];
}

export function StrengthsList({
  strengths,
}: StrengthsListProps): ReactElement {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-base">Strengths</CardTitle>
          <CardDescription className="mt-1">
            What already works in your favor
          </CardDescription>
        </div>
        <Badge tone="success">{strengths.length}</Badge>
      </CardHeader>
      {strengths.length === 0 ? (
        <p className="text-sm text-[var(--ink-muted)]">
          No strengths recorded yet.
        </p>
      ) : (
        <div className="space-y-2">
          {strengths.map((strength, index) => (
            <div
              key={index}
              className="flex items-start gap-3 rounded-2xl bg-[var(--success-soft)] border border-[var(--border)] p-4"
            >
              <div className="h-8 w-8 rounded-xl bg-[var(--surface)] flex items-center justify-center shrink-0 text-[var(--success)]">
                <CheckCircle2 size={14} />
              </div>
              <div className="text-sm text-[var(--ink)]">{strength}</div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
