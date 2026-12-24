import express from "express";

import * as resumeController from "../controllers/resume.controller";
import * as versionController from "../controllers/version.controller";
import { requireAuth } from "../middleware/auth";
import { analyzeLimiter, uploadLimiter } from "../middleware/rateLimit";
import { uploadResumeFile } from "../middleware/upload";
import { validateBody } from "../middleware/validate";
import { exportEventSchema } from "../validators/export";
import {
  analyzeResumeSchema,
  rewriteResumeSchema,
  updateResumeSchema,
} from "../validators/resume";

const router = express.Router();

router.use(requireAuth);

router.post(
  "/upload",
  uploadLimiter,
  uploadResumeFile,
  resumeController.upload
);
router.get("/", resumeController.list);
router.post(
  "/:id/analyze",
  analyzeLimiter,
  validateBody(analyzeResumeSchema),
  resumeController.analyze
);
router.post(
  "/:id/rewrite",
  validateBody(rewriteResumeSchema),
  resumeController.rewrite
);
router.get("/:id/analyses", resumeController.listAnalyses);
router.get("/:id/diff", versionController.diff);
router.get(
  "/:id/versions/:versionId/analysis",
  resumeController.getVersionAnalysis
);
router.get(
  "/:id/versions/:versionId/export",
  resumeController.exportDocx
);
router.post(
  "/:id/versions/:versionId/export-events",
  validateBody(exportEventSchema),
  resumeController.logExportEvent
);
router.get("/:id", resumeController.get);
router.get("/:id/versions/:versionId", resumeController.getVersion);
router.patch(
  "/:id",
  validateBody(updateResumeSchema),
  resumeController.update
);
router.delete("/:id", resumeController.remove);

export default router;
