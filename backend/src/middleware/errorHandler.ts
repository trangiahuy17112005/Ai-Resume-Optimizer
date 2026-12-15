import type { NextFunction, Request, Response } from "express";
import env from "../config/env";
import ApiError from "../utils/ApiError";

interface ErrorLike extends Error {
  statusCode?: number;
  details?: unknown;
  errors?: Record<string, { message: string }>;
  path?: string;
  value?: unknown;
  code?: string | number;
  keyValue?: Record<string, unknown>;
  issues?: unknown;
}

export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

export function errorHandler(
  err: ErrorLike,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details;

  if (err.name === "ValidationError" && err.errors) {
    status = 400;
    details = Object.fromEntries(
      Object.entries(err.errors).map(([k, v]) => [k, v.message])
    );
    message = "Validation failed";
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    status = 409;
    message = "Duplicate key";
    details = err.keyValue;
  } else if (err.name === "ZodError") {
    status = 400;
    message = "Validation failed";
    details = err.issues;
  }

  if (status >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }

  res.status(status).json({
    error: {
      message,
      ...(details ? { details } : {}),
      ...(env.isProd ? {} : { stack: err.stack }),
    },
  });
}
