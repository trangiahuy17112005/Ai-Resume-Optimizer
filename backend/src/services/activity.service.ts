import mongoose from "mongoose";

import { ActivityLog, type ActivityType } from "../models/ActivityLog";
import { publishActivity } from "./activityStream.service";

export interface ActivityLogInput {
  type: ActivityType;
  title: string;
  subtitle: string;
  label: string;
  resumeId?: string;
  metadata?: Record<string, unknown>;
}

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  subtitle: string;
  label: string;
  at: Date;
  resumeId?: string;
}

export interface HistoryTotals {
  all: number;
  upload: number;
  analyze: number;
  rewrite: number;
  export: number;
  match: number;
  cover_letter: number;
  interview: number;
}

export interface HistoryData {
  events: ActivityItem[];
  totals: HistoryTotals;
}

// Persist one activity event without failing the caller's main action.
export async function log(
  userId: string,
  input: ActivityLogInput
): Promise<void> {
  try {
    if (!mongoose.isValidObjectId(userId)) {
      return;
    }

    const entry = await ActivityLog.create({
      userId,
      type: input.type,
      title: input.title,
      subtitle: input.subtitle,
      label: input.label,
      ...(input.resumeId && mongoose.isValidObjectId(input.resumeId)
        ? { resumeId: input.resumeId }
        : {}),
      ...(input.metadata ? { metadata: input.metadata } : {}),
    });

    publishActivity(userId, serializeActivity(entry));
  } catch (error) {
    console.error("[Activity] Failed to log activity:", error);
  }
}

function serializeActivity(entry: {
  _id: mongoose.Types.ObjectId;
  type: ActivityType;
  title: string;
  subtitle: string;
  label: string;
  resumeId?: mongoose.Types.ObjectId | null;
  createdAt: Date;
}): ActivityItem {
  return {
    id: entry._id.toString(),
    type: entry.type,
    title: entry.title,
    subtitle: entry.subtitle,
    label: entry.label,
    at: entry.createdAt,
    ...(entry.resumeId ? { resumeId: entry.resumeId.toString() } : {}),
  };
}

// Return the user's activity history, newest first, with per-type totals.
export async function getHistory(userId: string): Promise<HistoryData> {
  const entries = await ActivityLog.find({ userId })
    .sort({ createdAt: -1 })
    .lean();
  const events = entries.map(serializeActivity);

  return {
    events,
    totals: {
      all: events.length,
      upload: events.filter((event) => event.type === "upload").length,
      analyze: events.filter((event) => event.type === "analyze").length,
      rewrite: events.filter((event) => event.type === "rewrite").length,
      export: events.filter((event) => event.type === "export").length,
      match: events.filter((event) => event.type === "match").length,
      cover_letter: events.filter((event) => event.type === "cover_letter")
        .length,
      interview: events.filter((event) => event.type === "interview").length,
    },
  };
}
