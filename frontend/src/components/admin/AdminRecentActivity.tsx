import type { ReactElement } from "react";
import { Clock } from "lucide-react";

import { Badge } from "../ui/Badge";
import { Card, CardDescription, CardHeader, CardTitle } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import { relativeTime } from "../../lib/utils";
import { activityIcon, activityTone } from "./activityMeta";
import type { AdminActivityLog } from "../../services/admin";

interface AdminRecentActivityProps {
  items: AdminActivityLog[];
}

export function AdminRecentActivity({
  items,
}: AdminRecentActivityProps): ReactElement {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Clock}
        title="No activity yet"
        description="Activity from all users will show up here."
      />
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <div>
          <CardTitle className="text-base">Recent activity</CardTitle>
          <CardDescription className="mt-1">
            Latest actions across all users (metadata only)
          </CardDescription>
        </div>
        <Badge tone="neutral">{items.length}</Badge>
      </CardHeader>

      <div className="space-y-3">
        {items.map((item): ReactElement => {
          const Icon = activityIcon(item.type);

          return (
            <div key={item.id} className="flex items-start gap-3">
              <div className="h-9 w-9 shrink-0 rounded-xl bg-[var(--surface-2)] flex items-center justify-center text-[var(--ink-muted)]">
                <Icon size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-[var(--ink)] truncate">
                  {item.title}
                </div>
                <div className="text-xs text-[var(--ink-muted)] mt-0.5 truncate">
                  {item.userName} · {item.userEmail}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 truncate">
                  {item.subtitle}
                </div>
              </div>
              <div className="text-right shrink-0">
                <Badge tone={activityTone(item.type)}>{item.label}</Badge>
                <div className="text-[10px] text-[var(--ink-muted)] mt-1">
                  {relativeTime(item.createdAt)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
