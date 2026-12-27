import type { NextFunction, Request, RequestHandler, Response } from "express";

import { ROLE_PERMISSIONS, type Permission } from "../config/rbac";
import ApiError from "../utils/ApiError";

// Allow the request only when the authenticated user's role grants every permission.
export function requirePermission(...permissions: Permission[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized("Authentication required"));
      return;
    }

    const granted = ROLE_PERMISSIONS[req.user.role];
    const allowed = permissions.every((permission) =>
      granted.includes(permission)
    );

    if (!allowed) {
      next(ApiError.forbidden("Insufficient permissions"));
      return;
    }

    next();
  };
}
