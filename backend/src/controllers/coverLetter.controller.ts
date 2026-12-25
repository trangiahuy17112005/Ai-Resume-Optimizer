import type { Request, Response } from "express";

import {
  createCoverLetter,
  deleteCoverLetter,
  generateCoverLetterDocx,
  getCoverLetter,
  improveCoverLetter,
  listCoverLetters,
  updateCoverLetter,
} from "../services/coverLetter.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";
import { coverLetterExportQuerySchema } from "../validators/coverLetter";
import type {
  CreateCoverLetterInput,
  ImproveCoverLetterInput,
  UpdateCoverLetterInput,
} from "../validators/coverLetter";

export const create = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const input = req.body as CreateCoverLetterInput;
    const coverLetter = await createCoverLetter(req.user.id, input);
    res.status(201).json({ coverLetter });
  }
);

export const list = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const coverLetters = await listCoverLetters(req.user.id);
    res.json({ coverLetters });
  }
);

export const get = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const coverLetter = await getCoverLetter(
      req.user.id,
      String(req.params.id)
    );
    res.json({ coverLetter });
  }
);

export const update = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const input = req.body as UpdateCoverLetterInput;
    const coverLetter = await updateCoverLetter(
      req.user.id,
      String(req.params.id),
      input
    );
    res.json({ coverLetter });
  }
);

export const improve = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const input = req.body as ImproveCoverLetterInput;
    const coverLetter = await improveCoverLetter(
      req.user.id,
      String(req.params.id),
      input
    );
    res.json({ coverLetter });
  }
);

export const remove = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    await deleteCoverLetter(req.user.id, String(req.params.id));
    res.status(204).end();
  }
);

export const exportDocx = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const query = coverLetterExportQuerySchema.safeParse(req.query);
    if (!query.success) {
      throw ApiError.badRequest("Invalid export format", query.error.issues);
    }

    if (query.data.format === "pdf") {
      throw ApiError.badRequest(
        "PDF export is generated in the browser. Use format=docx on this endpoint."
      );
    }

    const exported = await generateCoverLetterDocx(
      req.user.id,
      String(req.params.id)
    );

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${exported.fileName}"`
    );
    res.setHeader("Content-Length", String(exported.buffer.length));
    res.send(exported.buffer);
  }
);
