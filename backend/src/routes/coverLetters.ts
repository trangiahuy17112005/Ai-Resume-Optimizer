import express from "express";

import * as coverLetterController from "../controllers/coverLetter.controller";
import { requireAuth } from "../middleware/auth";
import { coverLetterLimiter } from "../middleware/rateLimit";
import { validateBody } from "../middleware/validate";
import {
  createCoverLetterSchema,
  improveCoverLetterSchema,
  updateCoverLetterSchema,
} from "../validators/coverLetter";

const router = express.Router();

router.use(requireAuth);

router.post(
  "/",
  coverLetterLimiter,
  validateBody(createCoverLetterSchema),
  coverLetterController.create
);
router.get("/", coverLetterController.list);
router.get("/:id/export", coverLetterController.exportDocx);
router.post(
  "/:id/improve",
  coverLetterLimiter,
  validateBody(improveCoverLetterSchema),
  coverLetterController.improve
);
router.get("/:id", coverLetterController.get);
router.patch(
  "/:id",
  validateBody(updateCoverLetterSchema),
  coverLetterController.update
);
router.delete("/:id", coverLetterController.remove);

export default router;
