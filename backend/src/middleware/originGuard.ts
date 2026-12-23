import type { NextFunction, Request, Response } from "express";

import env from "../config/env";
import ApiError from "../utils/ApiError";

const MUTATING_METHODS = ["POST", "PUT", "PATCH", "DELETE"];

// Reject cookie-authenticated write requests coming from unknown browser origins.
export function verifyOrigin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!MUTATING_METHODS.includes(req.method)) {
    next();
    return;
  }

  const origin = req.headers.origin;

  if (!origin) {
    next();
    return;
  }

  if (!env.clientOrigins.includes(origin)) {
    next(ApiError.forbidden("Origin not allowed"));
    return;
  }

  next();
}
