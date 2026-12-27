import mongoose from "mongoose";

import env from "../config/env";
import {
  ActivityLog,
  type ActivityLogDocument,
  type ActivityType,
} from "../models/ActivityLog";
import { CoverLetter } from "../models/CoverLetter";
import { InterviewSession } from "../models/InterviewSession";
import { JobMatch } from "../models/JobMatch";
import { revokeAllRefreshTokens } from "../models/RefreshToken";
import { Resume } from "../models/Resume";
import { ResumeAnalysis } from "../models/ResumeAnalysis";
import {
  User,
  type AuthProvider,
  type UserDocument,
  type UserRole,
} from "../models/User";
import ApiError from "../utils/ApiError";
import { toId } from "../utils/ownership";
import type {
  ListLogsQuery,
  ListUsersQuery,
  UpdateUserInput,
} from "../validators/admin";

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  authProviders: AuthProvider[];
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminUsersResult {
  users: AdminUserItem[];
  pagination: Pagination;
}

export interface AdminActivityLogItem {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  type: ActivityType;
  title: string;
  subtitle: string;
  label: string;
  resumeId?: string;
  metadata?: unknown;
  createdAt: Date;
}

export interface AdminLogsResult {
  logs: AdminActivityLogItem[];
  pagination: Pagination;
}

export interface AdminUserCounts {
  total: number;
  active: number;
  locked: number;
  admins: number;
}

export interface AdminStats {
  users: AdminUserCounts;
  resumes: number;
  analyses: number;
  coverLetters: number;
  interviews: number;
  jobMatches: number;
  activityTotal: number;
  recentActivity: AdminActivityLogItem[];
}

interface UserSummary {
  name: string;
  email: string;
}

// Serialize a user for the admin dashboard without sensitive fields.
function serializeAdminUser(user: UserDocument): AdminUserItem {
  const result: AdminUserItem = {
    id: toId(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    authProviders: user.authProviders,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  if (user.avatar) {
    result.avatar = user.avatar;
  }

  return result;
}

function buildPagination(
  page: number,
  limit: number,
  total: number
): Pagination {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Load display names and emails for the users referenced by activity logs.
async function loadUserSummaries(
  ids: mongoose.Types.ObjectId[]
): Promise<Map<string, UserSummary>> {
  const uniqueIds = Array.from(new Set(ids.map((id) => id.toString())));
  const summaries = new Map<string, UserSummary>();

  if (uniqueIds.length === 0) {
    return summaries;
  }

  const users = await User.find({ _id: { $in: uniqueIds } })
    .select("_id name email")
    .lean();

  for (const user of users) {
    summaries.set(user._id.toString(), {
      name: user.name,
      email: user.email,
    });
  }

  return summaries;
}

function serializeActivityLog(
  entry: ActivityLogDocument,
  summaries: Map<string, UserSummary>
): AdminActivityLogItem {
  const userId = entry.userId.toString();
  const summary = summaries.get(userId);
  const result: AdminActivityLogItem = {
    id: entry._id.toString(),
    userId,
    userName: summary ? summary.name : "Unknown user",
    userEmail: summary ? summary.email : "",
    type: entry.type,
    title: entry.title,
    subtitle: entry.subtitle,
    label: entry.label,
    createdAt: entry.createdAt,
  };

  if (entry.resumeId) {
    result.resumeId = entry.resumeId.toString();
  }

  if (entry.metadata) {
    result.metadata = entry.metadata;
  }

  return result;
}

// Return system-wide totals and the most recent activity events.
export async function getStats(): Promise<AdminStats> {
  const [
    userTotal,
    activeUsers,
    lockedUsers,
    adminUsers,
    resumes,
    analyses,
    coverLetters,
    interviews,
    jobMatches,
    activityTotal,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),
    User.countDocuments({ role: "admin" }),
    Resume.countDocuments(),
    ResumeAnalysis.countDocuments(),
    CoverLetter.countDocuments(),
    InterviewSession.countDocuments(),
    JobMatch.countDocuments(),
    ActivityLog.countDocuments(),
  ]);

  const recentEntries = await ActivityLog.find()
    .sort({ createdAt: -1 })
    .limit(8);
  const summaries = await loadUserSummaries(
    recentEntries.map((entry) => entry.userId)
  );

  return {
    users: {
      total: userTotal,
      active: activeUsers,
      locked: lockedUsers,
      admins: adminUsers,
    },
    resumes,
    analyses,
    coverLetters,
    interviews,
    jobMatches,
    activityTotal,
    recentActivity: recentEntries.map((entry) =>
      serializeActivityLog(entry, summaries)
    ),
  };
}

// List users with pagination and optional name/email search.
export async function listUsers(
  input: ListUsersQuery
): Promise<AdminUsersResult> {
  const search = input.search ? input.search.trim() : "";
  const filter =
    search.length > 0
      ? {
          $or: [
            { name: { $regex: escapeRegex(search), $options: "i" } },
            { email: { $regex: escapeRegex(search), $options: "i" } },
          ],
        }
      : {};

  const skip = (input.page - 1) * input.limit;
  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(input.limit),
  ]);

  return {
    users: users.map(serializeAdminUser),
    pagination: buildPagination(input.page, input.limit, total),
  };
}

// Change a user's role or lock state; revoke sessions when locking.
export async function updateUser(
  actorId: string,
  targetId: string,
  input: UpdateUserInput
): Promise<AdminUserItem> {
  if (!mongoose.isValidObjectId(targetId)) {
    throw ApiError.notFound("User not found");
  }

  const target = await User.findById(targetId);

  if (!target) {
    throw ApiError.notFound("User not found");
  }

  const isSelf = actorId === targetId;

  if (isSelf && input.role !== undefined && input.role !== "admin") {
    throw ApiError.badRequest("You cannot change your own admin role");
  }

  if (isSelf && input.isActive === false) {
    throw ApiError.badRequest("You cannot lock your own account");
  }

  if (input.role !== undefined) {
    target.role = input.role;
  }

  if (input.isActive !== undefined) {
    target.isActive = input.isActive;
  }

  await target.save();

  if (input.isActive === false) {
    await revokeAllRefreshTokens(targetId);
  }

  return serializeAdminUser(target);
}

// List system-wide activity logs with user, type, and time filters.
export async function listLogs(input: ListLogsQuery): Promise<AdminLogsResult> {
  if (input.from && input.to && input.from.getTime() > input.to.getTime()) {
    throw ApiError.badRequest("'from' must be before 'to'");
  }

  const filter: {
    userId?: mongoose.Types.ObjectId;
    type?: ActivityType;
    createdAt?: { $gte?: Date; $lte?: Date };
  } = {};

  if (input.userId) {
    filter.userId = new mongoose.Types.ObjectId(input.userId);
  }

  if (input.type) {
    filter.type = input.type;
  }

  if (input.from || input.to) {
    const createdAt: { $gte?: Date; $lte?: Date } = {};

    if (input.from) {
      createdAt.$gte = input.from;
    }

    if (input.to) {
      createdAt.$lte = input.to;
    }

    filter.createdAt = createdAt;
  }

  const skip = (input.page - 1) * input.limit;
  const [total, entries] = await Promise.all([
    ActivityLog.countDocuments(filter),
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(input.limit),
  ]);
  const summaries = await loadUserSummaries(
    entries.map((entry) => entry.userId)
  );

  return {
    logs: entries.map((entry) => serializeActivityLog(entry, summaries)),
    pagination: buildPagination(input.page, input.limit, total),
  };
}

// Promote the accounts listed in ADMIN_EMAILS without demoting anyone.
export async function bootstrapAdmins(): Promise<void> {
  const emails = env.adminEmails;

  if (emails.length === 0) {
    return;
  }

  try {
    const result = await User.updateMany(
      { email: { $in: emails } },
      { $set: { role: "admin" } }
    );

    if (result.modifiedCount > 0) {
      console.log(
        `[Admin] Promoted ${result.modifiedCount} account(s) to admin`
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Admin] Failed to bootstrap admin accounts:", message);
  }
}
