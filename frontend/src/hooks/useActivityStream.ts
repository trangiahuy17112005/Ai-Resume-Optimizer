import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../context/AuthContext";
import { apiBaseUrl } from "../services/client";

// Refresh activity history whenever the server pushes a new activity event.
export function useActivityStream(): void {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user ? user.id : null;

  useEffect((): (() => void) | undefined => {
    if (!userId) {
      return;
    }

    const baseUrl = apiBaseUrl.replace(/\/+$/, "");
    const source = new EventSource(`${baseUrl}/history/stream`, {
      withCredentials: true,
    });

    let hasOpened = false;

    function refreshHistory(): void {
      queryClient.invalidateQueries({ queryKey: ["analytics", "history"] });
    }

    function onOpen(): void {
      // Catch up on events missed while the stream was reconnecting.
      if (hasOpened) {
        refreshHistory();
      }
      hasOpened = true;
    }

    source.addEventListener("open", onOpen);
    source.addEventListener("activity", refreshHistory);

    return (): void => {
      source.removeEventListener("open", onOpen);
      source.removeEventListener("activity", refreshHistory);
      source.close();
    };
  }, [userId, queryClient]);
}
