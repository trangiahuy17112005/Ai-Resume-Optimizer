import {
  BarChart3,
  Bot,
  FileText,
  History,
  Layers,
  LayoutGrid,
  Mail,
  Target,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavEntry {
  to: string;
  icon: LucideIcon;
  label: string;
}

export const NAV_ENTRIES: NavEntry[] = [
  { to: "/dashboard", icon: LayoutGrid, label: "Dashboard" },
  { to: "/resumes", icon: FileText, label: "Resumes" },
  { to: "/versions", icon: Layers, label: "Versions" },
  { to: "/ats-match", icon: Target, label: "ATS Match" },
  { to: "/cover-letters", icon: Mail, label: "Cover Letter" },
  { to: "/interview", icon: Bot, label: "Interview" },
  { to: "/insights", icon: BarChart3, label: "Insights" },
  { to: "/history", icon: History, label: "History" },
];
