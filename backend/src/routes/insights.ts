import express from "express";

import * as insightsController from "../controllers/insights.controller";
import { requireAuth } from "../middleware/auth";

const router = express.Router();

router.use(requireAuth);
router.get("/", insightsController.insights);

export default router;
