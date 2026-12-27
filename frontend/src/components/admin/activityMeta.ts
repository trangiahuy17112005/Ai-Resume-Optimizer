import {
  Bot,
  Download,
  FileSearch,
  Mail,
  PenLine,
  Target,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { AdminActivityType } from "../../services/admin";

export type AdminBadgeTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "ink";

export interface ActivityTypeOption {
  value: AdminActivityType;
  label: string;
}

export interface ActivityFilterOption {
  value: AdminActivityType | "all";
  label: string;
}

export const ACTIVITY_FILTER_OPTIONS: ActivityFilterOption[] = [
  { value: "all", label: "All types" },
  { value: "upload", label: "Upload" },
  { value: "analyze", label: "Analyze" },
  { value: "rewrite", label: "Rewrite" },
  { value: "export", label: "Export" },
  { value: "match", label: "Job match" },
  { value: "cover_letter", label: "Cover letter" },
  { value: "interview", label: "Interview" },
];

export function activityIcon(type: AdminActivityType): LucideIcon {
  if (type === "upload") return Upload;
  if (type === "analyze") return FileSearch;
  if (type === "rewrite") return PenLine;
  if (type === "export") return Download;
  if (type === "match") return Target;
  if (type === "cover_letter") return Mail;
  return Bot;
}

export function activityTone(type: AdminActivityType): AdminBadgeTone {
  if (type === "upload") return "neutral";
  if (type === "analyze") return "accent";
  if (type === "rewrite") return "warning";
  if (type === "export") return "success";
  if (type === "match") return "accent";
  if (type === "cover_letter") return "success";
  return "ink";
}

export function parseActivityFilter(
  value: string
): AdminActivityType | "all" {
  if (
    value === "upload" ||
    value === "analyze" ||
    value === "rewrite" ||
    value === "export" ||
    value === "match" ||
    value === "cover_letter" ||
    value === "interview"
  ) {
    return value;
  }

  return "all";
}
