import type { Request, Response } from "express";

import {
  getStats,
  listLogs as listLogsService,
  listUsers as listUsersService,
  updateUser as updateUserService,
} from "../services/admin.service";
import {
  listLogsQuerySchema,
  listUsersQuerySchema,
  updateUserSchema,
} from "../validators/admin";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";

export const stats = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const data = await getStats();
    res.json({ stats: data });
  }
);

export const users = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const parsed = listUsersQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw ApiError.badRequest("Validation failed", parsed.error.issues);
    }

    const data = await listUsersService(parsed.data);
    res.json(data);
  }
);

export const updateUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const parsed = updateUserSchema.safeParse(req.body);

    if (!parsed.success) {
      throw ApiError.badRequest("Validation failed", parsed.error.issues);
    }

    const targetId = String(req.params.id || "");
    const user = await updateUserService(
      req.user.id,
      targetId,
      parsed.data
    );
    res.json({ user });
  }
);

export const logs = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const parsed = listLogsQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw ApiError.badRequest("Validation failed", parsed.error.issues);
    }

    const data = await listLogsService(parsed.data);
    res.json(data);
  }
);
