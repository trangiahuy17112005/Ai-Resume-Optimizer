import type { Request, Response } from "express";

import {
  deleteResume,
  getResume,
  getResumeVersion,
  listResumes,
  updateResume,
  uploadResume,
} from "../services/resume.service";
import {
  analyzeResumeVersion,
  getAnalysisForVersion,
  listResumeAnalyses,
} from "../services/analysis.service";
import { applyResumeRewrites } from "../services/rewrite.service";
import { generateDocxExport, logPdfExport } from "../services/export.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";
import type { AnalyzeResumeInput } from "../validators/analysis";
import { exportQuerySchema } from "../validators/export";
import type { RewriteResumeInput } from "../validators/rewrite";
import {
  listResumesQuerySchema,
  type UpdateResumeInput,
} from "../validators/resume";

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

    const query = listResumesQuerySchema.safeParse(req.query);
    if (!query.success) {
      throw ApiError.badRequest("Invalid pagination query", query.error.issues);
    }

    const result = await listResumes(
      req.user.id,
      query.data.page,
      query.data.limit,
      query.data.fileType,
      query.data.sortBy,
      query.data.search
    );
    res.json(result);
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

export const analyze = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const input = req.body as AnalyzeResumeInput;
    const analysis = await analyzeResumeVersion(
      req.user.id,
      String(req.params.id),
      input
    );
    res.json({ analysis });
  }
);

export const getVersionAnalysis = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const analysis = await getAnalysisForVersion(
      req.user.id,
      String(req.params.id),
      String(req.params.versionId)
    );
    res.json({ analysis });
  }
);

export const listAnalyses = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const analyses = await listResumeAnalyses(
      req.user.id,
      String(req.params.id)
    );
    res.json({ analyses });
  }
);

export const rewrite = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const input = req.body as RewriteResumeInput;
    const result = await applyResumeRewrites(
      req.user.id,
      String(req.params.id),
      input
    );
    res.json(result);
  }
);

export const exportDocx = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const query = exportQuerySchema.safeParse(req.query);
    if (!query.success) {
      throw ApiError.badRequest(
        "Invalid export format. Only DOCX export is supported by this endpoint.",
        query.error.issues
      );
    }

    const exported = await generateDocxExport(
      req.user.id,
      String(req.params.id),
      String(req.params.versionId)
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

export const logExportEvent = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    await logPdfExport(
      req.user.id,
      String(req.params.id),
      String(req.params.versionId)
    );
    res.status(204).end();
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
