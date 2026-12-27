import express from "express";

import * as historyController from "../controllers/history.controller";
import { requireAuth } from "../middleware/auth";

const router = express.Router();

router.use(requireAuth);
router.get("/stream", historyController.stream);
router.get("/", historyController.history);

export default router;
