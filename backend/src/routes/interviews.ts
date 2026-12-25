import express from "express";

import * as interviewController from "../controllers/interview.controller";
import { requireAuth } from "../middleware/auth";
import { interviewLimiter } from "../middleware/rateLimit";
import { validateBody } from "../middleware/validate";
import {
  createInterviewSchema,
  submitInterviewAnswersSchema,
} from "../validators/interview";

const router = express.Router();

router.use(requireAuth);

router.post(
  "/",
  interviewLimiter,
  validateBody(createInterviewSchema),
  interviewController.create
);
router.get("/", interviewController.list);
router.get("/stats", interviewController.stats);
router.get("/:id", interviewController.get);
router.post(
  "/:id/answers",
  validateBody(submitInterviewAnswersSchema),
  interviewController.submitAnswers
);
router.post("/:id/complete", interviewLimiter, interviewController.complete);
router.delete("/:id", interviewController.remove);

export default router;
