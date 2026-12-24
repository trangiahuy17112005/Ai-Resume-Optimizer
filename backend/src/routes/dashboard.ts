import express from "express";

import * as dashboardController from "../controllers/dashboard.controller";
import { requireAuth } from "../middleware/auth";

const router = express.Router();

router.use(requireAuth);
router.get("/", dashboardController.dashboard);

export default router;
