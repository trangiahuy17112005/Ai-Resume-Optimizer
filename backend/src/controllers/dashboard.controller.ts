import type { Request, Response } from "express";

import { getDashboard } from "../services/dashboard.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";

export const dashboard = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const data = await getDashboard(req.user.id);
    res.json(data);
  }
);
