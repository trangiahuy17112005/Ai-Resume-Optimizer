import type { UserRole } from "../models/User";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}
