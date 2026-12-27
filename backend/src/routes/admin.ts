import express from "express";

import * as adminController from "../controllers/admin.controller";
import { requireAuth, requireRole } from "../middleware/auth";
import { requirePermission } from "../middleware/rbac";

const router = express.Router();

router.use(requireAuth, requireRole("admin"));

router.get(
  "/stats",
  requirePermission("admin.stats.read"),
  adminController.stats
);
router.get(
  "/users",
  requirePermission("admin.users.read"),
  adminController.users
);
router.patch(
  "/users/:id",
  requirePermission("admin.users.update"),
  adminController.updateUser
);
router.get(
  "/logs",
  requirePermission("admin.logs.read"),
  adminController.logs
);

export default router;
