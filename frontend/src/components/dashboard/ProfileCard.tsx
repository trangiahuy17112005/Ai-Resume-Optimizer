import { useNavigate } from "react-router-dom";
import { Upload, BarChart3, Calendar } from "lucide-react";
import type { ReactElement } from "react";

import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import type { ProfileStat } from "../../services/analytics";

interface ProfileUser {
  name?: string;
  email?: string;
  createdAt?: string | Date;
}

interface ProfileCardProps {
  user?: ProfileUser | null;
  stats: ProfileStat[];
}

function memberSince(date?: string | Date): string | null {
  if (!date) return null;

  const d = new Date(date);
  return d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

export function ProfileCard({ user, stats }: ProfileCardProps): ReactElement {
  const nav = useNavigate();
  const profile: ProfileUser = user || {};
  const since = memberSince(profile.createdAt);

  return (
    <Card className="h-full flex flex-col items-center text-center">
      <Avatar name={profile.name} size={72} className="ring-4" />

      <div className="mt-3">
        <div className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
          {profile.name || "Ravi Teja"}
        </div>
        <div className="text-xs text-[var(--ink-muted)] mt-0.5">
          {profile.email || "you@example.com"}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 w-full mt-4 pt-4 border-t border-[var(--border)]">
        {stats.map((s) => (
          <div key={s.label}>
            <div className="text-[10px] uppercase tracking-wide text-[var(--ink-muted)]">
              {s.label}
            </div>
            <div className="font-display tabular text-xl font-semibold mt-0.5 text-[var(--ink)]">
              {s.value}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-5 w-full space-y-3">
        <div className="grid grid-cols-2 gap-2 w-full">
          <Button
            variant="outline"
            size="sm"
            onClick={() => nav("/resumes")}
            className="w-full"
          >
            <Upload size={13} /> Upload
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => nav("/insights")}
            className="w-full"
          >
            <BarChart3 size={13} /> Insights
          </Button>
        </div>
        {since && (
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-[var(--ink-muted)]">
            <Calendar size={10} />
            Member since {since}
          </div>
        )}
      </div>
    </Card>
  );
}
