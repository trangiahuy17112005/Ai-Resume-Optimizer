import type { ReactElement } from "react";

import { cn } from "../../lib/utils";
import type { ResumeVersion } from "../../services/resume";

interface VersionSwitcherProps {
  versions: ResumeVersion[];
  activeId?: string;
  onChange: (versionId: string) => void;
}

export function VersionSwitcher({
  versions,
  activeId,
  onChange,
}: VersionSwitcherProps): ReactElement | null {
  if (versions.length === 0) return null;

  return (
    <div className="inline-flex items-center gap-1 bg-[var(--surface-2)] border border-[var(--border)] p-1 rounded-full">
      {versions.map((v) => (
        <button
          key={v.id}
          onClick={() => onChange(v.id)}
          className={cn(
            "h-8 px-3 text-xs font-medium rounded-full transition-colors tabular",
            (activeId === v.id ? ("bg-[var(--surface)] text-[var(--ink)] shadow-card") : ("text-[var(--ink-muted)] hover:text-[var(--ink)]"))
          )}
        >
          {v.label}
        </button>
      ))}
    </div>
  );
}
