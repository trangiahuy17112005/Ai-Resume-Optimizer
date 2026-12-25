import express from "express";

import * as atsController from "../controllers/ats.controller";
import { requireAuth } from "../middleware/auth";
import { jobMatchLimiter } from "../middleware/rateLimit";
import { validateBody } from "../middleware/validate";
import { createJobMatchSchema } from "../validators/ats";

const router = express.Router();

router.use(requireAuth);

router.post(
  "/match",
  jobMatchLimiter,
  validateBody(createJobMatchSchema),
  atsController.match
);
router.get("/matches", atsController.listMatches);
router.delete("/matches/:id", atsController.removeMatch);

export default router;
