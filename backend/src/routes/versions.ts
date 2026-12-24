import express from "express";

import * as versionController from "../controllers/version.controller";
import { requireAuth } from "../middleware/auth";

const router = express.Router();

router.use(requireAuth);
router.get("/", versionController.list);

export default router;
