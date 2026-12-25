import type { Request, Response } from "express";

import {
  deleteJobMatch,
  listJobMatches,
  matchResumeToJob,
} from "../services/ats.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";
import { listJobMatchesQuerySchema } from "../validators/ats";
import type { CreateJobMatchInput } from "../validators/ats";

export const match = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const input = req.body as CreateJobMatchInput;
    const matchResult = await matchResumeToJob(req.user.id, input);
    res.status(201).json({ match: matchResult });
  }
);

export const listMatches = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const query = listJobMatchesQuerySchema.safeParse(req.query);
    if (!query.success) {
      throw ApiError.badRequest("Invalid matches query", query.error.issues);
    }

    const matches = await listJobMatches(req.user.id, query.data.resumeId);
    res.json({ matches });
  }
);

export const removeMatch = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    await deleteJobMatch(req.user.id, String(req.params.id));
    res.status(204).end();
  }
);
