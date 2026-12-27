import type { ReactElement } from "react";
import {
  Activity,
  Bot,
  FileSearch,
  FileText,
  Mail,
  Target,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Card } from "../ui/Card";
import type { AdminStats } from "../../services/admin";

interface AdminStatItem {
  label: string;
  value: number;
  icon: LucideIcon;
  hint?: string;
}

interface AdminStatsCardsProps {
  stats: AdminStats;
}

export function AdminStatsCards({
  stats,
}: AdminStatsCardsProps): ReactElement {
  const items: AdminStatItem[] = [
    {
      label: "Users",
      value: stats.users.total,
      icon: Users,
      hint: `${stats.users.active} active · ${stats.users.locked} locked · ${stats.users.admins} admin`,
    },
    { label: "Resumes", value: stats.resumes, icon: FileText },
    { label: "Analyses", value: stats.analyses, icon: FileSearch },
    { label: "Cover letters", value: stats.coverLetters, icon: Mail },
    { label: "Interviews", value: stats.interviews, icon: Bot },
    { label: "Job matches", value: stats.jobMatches, icon: Target },
    { label: "Activities", value: stats.activityTotal, icon: Activity },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {items.map((item): ReactElement => {
        const Icon = item.icon;

        return (
          <Card key={item.label} className="relative overflow-hidden">
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full flex items-center justify-center bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                  <Icon size={14} />
                </div>
                <span className="text-xs truncate text-[var(--ink-muted)]">
                  {item.label}
                </span>
              </div>
              <span className="font-display tabular text-3xl font-semibold tracking-tight text-[var(--ink)]">
                {item.value}
              </span>
              {item.hint && (
                <span className="text-[11px] text-[var(--ink-muted)] truncate">
                  {item.hint}
                </span>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
