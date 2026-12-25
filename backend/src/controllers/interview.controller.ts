import type { Request, Response } from "express";

import {
  completeInterviewSession,
  createInterviewSession,
  deleteInterviewSession,
  getInterviewSession,
  getInterviewStats,
  listInterviewSessions,
  submitInterviewAnswers,
} from "../services/interview.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";
import type {
  CreateInterviewInput,
  SubmitInterviewAnswersInput,
} from "../validators/interview";

export const create = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const input = req.body as CreateInterviewInput;
    const session = await createInterviewSession(req.user.id, input);
    res.status(201).json({ session });
  }
);

export const list = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const sessions = await listInterviewSessions(req.user.id);
    res.json({ sessions });
  }
);

export const stats = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const summary = await getInterviewStats(req.user.id);
    res.json(summary);
  }
);

export const get = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const session = await getInterviewSession(
      req.user.id,
      String(req.params.id)
    );
    res.json({ session });
  }
);

export const submitAnswers = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const input = req.body as SubmitInterviewAnswersInput;
    const session = await submitInterviewAnswers(
      req.user.id,
      String(req.params.id),
      input
    );
    res.json({ session });
  }
);

export const complete = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const session = await completeInterviewSession(
      req.user.id,
      String(req.params.id)
    );
    res.json({ session });
  }
);

export const remove = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    await deleteInterviewSession(req.user.id, String(req.params.id));
    res.status(204).end();
  }
);
