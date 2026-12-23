import type { NextFunction, Request, RequestHandler, Response } from "express";
import multer from "multer";

import env from "../config/env";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxUploadMb * 1024 * 1024,
    files: 1,
  },
});

// Parse a single multipart file field named "file" into memory.
export const uploadResumeFile: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  upload.single("file")(req, res, (error: unknown): void => {
    if (error) {
      next(error);
      return;
    }

    next();
  });
};
