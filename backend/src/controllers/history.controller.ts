import type { Request, Response } from "express";

import { getHistory } from "../services/activity.service";
import { subscribeToActivity } from "../services/activityStream.service";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/asyncHandler";

const HEARTBEAT_INTERVAL_MS = 20_000;

export const history = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const data = await getHistory(req.user.id);
    res.json(data);
  }
);

// Keep an SSE stream open for the authenticated user's new activity events.
export const stream = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required");
    }

    res.status(200);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();
    res.write("retry: 5000\n\n");

    req.socket.setTimeout(0);
    req.socket.setNoDelay(true);

    const unsubscribe = subscribeToActivity(req.user.id, res);

    const heartbeat = setInterval((): void => {
      if (res.writableEnded || res.destroyed) {
        cleanup();
        return;
      }

      try {
        res.write(": ping\n\n");
      } catch {
        cleanup();
      }
    }, HEARTBEAT_INTERVAL_MS);

    let closed = false;

    function cleanup(): void {
      if (closed) {
        return;
      }

      closed = true;
      clearInterval(heartbeat);
      unsubscribe();
    }

    res.on("close", cleanup);
    res.on("error", cleanup);
  }
);
