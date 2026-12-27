import type { Response } from "express";

import type { ActivityItem } from "./activity.service";

const subscribers = new Map<string, Set<Response>>();

// Register an SSE response for a user's activity events.
export function subscribeToActivity(userId: string, res: Response): () => void {
  let connections = subscribers.get(userId);

  if (!connections) {
    connections = new Set();
    subscribers.set(userId, connections);
  }

  connections.add(res);

  return (): void => {
    const current = subscribers.get(userId);

    if (!current) {
      return;
    }

    current.delete(res);

    if (current.size === 0) {
      subscribers.delete(userId);
    }
  };
}

// Push one activity event to every open stream belonging to the user.
export function publishActivity(userId: string, activity: ActivityItem): void {
  const connections = subscribers.get(userId);

  if (!connections) {
    return;
  }

  const payload = `event: activity\ndata: ${JSON.stringify({
    id: activity.id,
    type: activity.type,
    at: activity.at,
  })}\n\n`;

  for (const res of connections) {
    if (res.writableEnded || res.destroyed) {
      connections.delete(res);
      continue;
    }

    try {
      res.write(payload);
    } catch {
      connections.delete(res);
    }
  }

  if (connections.size === 0) {
    subscribers.delete(userId);
  }
}
