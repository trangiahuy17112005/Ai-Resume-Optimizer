import { rateLimit } from "express-rate-limit";
import type { Response } from "express";

function limitHandler(_req: unknown, res: Response): void {
  res.status(429).json({
    error: { message: "Too many requests, please try again later." },
  });
}

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler,
});

export const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler,
});

export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler,
});

export const analyzeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user?.id || "unauthenticated",
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler,
});

export const jobMatchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user?.id || "unauthenticated",
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler,
});

export const coverLetterLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user?.id || "unauthenticated",
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler,
});

export const interviewLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user?.id || "unauthenticated",
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler,
});
