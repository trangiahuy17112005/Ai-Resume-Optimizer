import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";

import ApiError from "../utils/ApiError";

// Validate and replace the request body with the parsed payload.
export function validateBody<T>(schema: ZodType<T>): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      next(ApiError.badRequest("Validation failed", result.error.issues));
      return;
    }

    req.body = result.data;
    next();
  };
}
