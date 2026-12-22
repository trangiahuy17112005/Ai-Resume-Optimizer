import type { NextFunction, Request, RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";

import env from "../config/env";
import { User, type UserRole } from "../models/User";
import ApiError from "../utils/ApiError";

interface AccessTokenPayload extends jwt.JwtPayload {
  sub?: string;
  type?: string;
}

// Verify the access cookie and load the current active user from the database.
export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cookies: Record<string, unknown> | undefined = req.cookies;
    const token = cookies ? cookies[env.cookieName] : undefined;

    if (typeof token !== "string" || !token) {
      next(ApiError.unauthorized("Authentication required"));
      return;
    }

    let payload: AccessTokenPayload;

    try {
      const decoded = jwt.verify(token, env.jwtSecret);

      if (!decoded || typeof decoded === "string") {
        next(ApiError.unauthorized("Authentication required"));
        return;
      }

      payload = decoded as AccessTokenPayload;
    } catch {
      next(ApiError.unauthorized("Authentication required"));
      return;
    }

    if (payload.type === "refresh" || typeof payload.sub !== "string") {
      next(ApiError.unauthorized("Authentication required"));
      return;
    }

    const user = await User.findById(payload.sub).select("_id email role isActive");

    if (!user || !user.isActive) {
      next(ApiError.unauthorized("Authentication required"));
      return;
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    };

    next();
  } catch (error) {
    next(error);
  }
}

// Allow only the listed roles on a protected route.
export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized("Authentication required"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(ApiError.forbidden("Insufficient permissions"));
      return;
    }

    next();
  };
}
