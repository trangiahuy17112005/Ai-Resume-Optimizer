import express from "express";

import * as authController from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth";
import { authLimiter, refreshLimiter } from "../middleware/rateLimit";
import { validateBody } from "../middleware/validate";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "../validators/auth";

const router = express.Router();

router.post(
  "/register",
  authLimiter,
  validateBody(registerSchema),
  authController.register
);
router.post(
  "/login",
  authLimiter,
  validateBody(loginSchema),
  authController.login
);
router.post("/refresh", refreshLimiter, authController.refresh);
router.post("/logout", authController.logout);

router.get("/me", requireAuth, authController.me);
router.patch(
  "/me",
  requireAuth,
  validateBody(updateProfileSchema),
  authController.updateMe
);
router.post(
  "/change-password",
  requireAuth,
  validateBody(changePasswordSchema),
  authController.updatePassword
);

export default router;
