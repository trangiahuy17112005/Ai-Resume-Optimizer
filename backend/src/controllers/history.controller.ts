import type { Request, Response } from "express";

import { getHistory } from "../services/activity.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";

export const history = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const data = await getHistory(req.user.id);
    res.json(data);
  }
);
