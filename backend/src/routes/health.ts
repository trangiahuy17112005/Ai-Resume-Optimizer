import express from "express";
import type { Request, Response } from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (req: Request, res: Response): void => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({
    status: "ok",
    uptime: process.uptime(),
    db: states[mongoose.connection.readyState] || "unknown",
    timestamp: new Date().toISOString(),
  });
});

export default router;
