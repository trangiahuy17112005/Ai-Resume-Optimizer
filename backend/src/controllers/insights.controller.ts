import type { Request, Response } from "express";

import { getInsights } from "../services/insights.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";

export const insights = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const data = await getInsights(req.user.id);
    res.json(data);
  }
);
