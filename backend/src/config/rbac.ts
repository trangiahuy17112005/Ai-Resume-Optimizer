import type { UserRole } from "../models/User";

export type Permission =
  | "admin.stats.read"
  | "admin.users.read"
  | "admin.users.update"
  | "admin.logs.read";

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  user: [],
  admin: [
    "admin.stats.read",
    "admin.users.read",
    "admin.users.update",
    "admin.logs.read",
  ],
};
