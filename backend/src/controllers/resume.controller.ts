import type { Request, Response } from "express";

import {
  deleteResume,
  getResume,
  getResumeVersion,
  listResumes,
  updateResume,
  uploadResume,
} from "../services/resume.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";
import type { UpdateResumeInput } from "../validators/resume";

export const upload = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const file = req.file
      ? {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          buffer: req.file.buffer,
        }
      : undefined;
    const resume = await uploadResume(req.user.id, file, req.body?.title);
    res.status(201).json({ resume });
  }
);

export const list = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const resumes = await listResumes(req.user.id);
    res.json({ resumes });
  }
);

export const get = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const resume = await getResume(req.user.id, String(req.params.id));
    res.json(resume);
  }
);

export const getVersion = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const version = await getResumeVersion(
      req.user.id,
      String(req.params.id),
      String(req.params.versionId)
    );
    res.json({ version });
  }
);

export const update = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const input = req.body as UpdateResumeInput;
    const resume = await updateResume(req.user.id, String(req.params.id), input.title);
    res.json(resume);
  }
);

export const remove = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    await deleteResume(req.user.id, String(req.params.id));
    res.status(204).end();
  }
);
