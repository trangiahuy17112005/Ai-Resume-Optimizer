import express from "express";

import * as authController from "../controllers/auth.controller";
import * as oauthController from "../controllers/oauth.controller";
import { requireAuth } from "../middleware/auth";
import {
  authLimiter,
  forgotPasswordLimiter,
  oauthExchangeLimiter,
  oauthLimiter,
  refreshLimiter,
  resetPasswordLimiter,
} from "../middleware/rateLimit";
import { validateBody } from "../middleware/validate";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  oauthExchangeSchema,
  registerSchema,
  resetPasswordSchema,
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

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validateBody(forgotPasswordSchema),
  authController.forgotPassword
);
router.post(
  "/reset-password",
  resetPasswordLimiter,
  validateBody(resetPasswordSchema),
  authController.resetPassword
);

router.get("/google", oauthLimiter, oauthController.startGoogle);
router.get("/google/callback", oauthLimiter, oauthController.googleCallback);
router.get("/github", oauthLimiter, oauthController.startGithub);
router.get("/github/callback", oauthLimiter, oauthController.githubCallback);
router.post(
  "/oauth/exchange",
  oauthExchangeLimiter,
  validateBody(oauthExchangeSchema),
  authController.exchangeOAuth
);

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
