import type { Request, Response } from "express";

import { diffResumeVersions, listVersions } from "../services/version.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";
import { diffQuerySchema } from "../validators/version";

export const list = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const versions = await listVersions(req.user.id);
    res.json(versions);
  }
);

export const diff = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const query = diffQuerySchema.safeParse(req.query);
    if (!query.success) {
      throw ApiError.badRequest("Invalid diff query", query.error.issues);
    }

    const result = await diffResumeVersions(
      req.user.id,
      String(req.params.id),
      query.data
    );
    res.json(result);
  }
);
