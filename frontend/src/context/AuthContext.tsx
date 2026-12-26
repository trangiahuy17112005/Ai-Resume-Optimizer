
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  type PropsWithChildren,
  type ReactElement,
} from "react";

import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "../services/auth";
import {
  ApiClientError,
  cancelPendingRefresh,
  markSessionEstablished,
} from "../services/client";
import type {
  LoginCredentials,
  ProfileUpdatePayload,
  RegisterCredentials,
  User,
} from "../types/auth";

const SESSION_HINT_KEY = "cvanta.has_session";

function hasSessionHint(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === "1";
  } catch {
    return false;
  }
}

function setSessionHint(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(SESSION_HINT_KEY, "1");
  } catch {
    /* storage unavailable */
  }
}

function clearSessionHint(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    /* storage unavailable */
  }
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (data: LoginCredentials) => Promise<void>;
  register: (data: RegisterCredentials) => Promise<void>;
  completeOAuth: (code: string) => Promise<void>;
  updateProfile: (data: ProfileUpdatePayload) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

// Create AuthContext
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Provide authentication state and functions to child components
export function AuthProvider({
  children,
}: PropsWithChildren): ReactElement {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(() => hasSessionHint());
  const sessionVersion = useRef<number>(0);

  const queryClient = useQueryClient();

  // Refresh the current user's authentication state
  const refresh = useCallback(async (): Promise<void> => {
    const versionAtStart = sessionVersion.current;

    try {
      const { user: currentUser } = await authApi.me();

      if (sessionVersion.current !== versionAtStart) {
        return;
      }

      setSessionHint();
      setUser(currentUser);
    } catch (error: unknown) {
      if (sessionVersion.current !== versionAtStart) {
        return;
      }

      setUser(null);

      if (error instanceof ApiClientError && error.status === 401) {
        clearSessionHint();
      }
    } finally {
      if (sessionVersion.current === versionAtStart) {
        setLoading(false);
      }
    }
  }, []);

  // Check authentication status when the provider mounts
  useEffect(() => {
    if (!hasSessionHint()) {
      return;
    }

    let active = true;
    const versionAtStart = sessionVersion.current;

    (async (): Promise<void> => {
      try {
        const { user: currentUser } = await authApi.me();

        if (!active || sessionVersion.current !== versionAtStart) {
          return;
        }

        setSessionHint();
        setUser(currentUser);
      } catch (error: unknown) {
        if (!active || sessionVersion.current !== versionAtStart) {
          return;
        }

        setUser(null);

        if (error instanceof ApiClientError && error.status === 401) {
          clearSessionHint();
        }
      } finally {
        if (active && sessionVersion.current === versionAtStart) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Clear the session when the interceptor cannot refresh the access token
  useEffect(() => {
    function handleExpired(): void {
      sessionVersion.current += 1;
      clearSessionHint();
      setUser(null);
      setLoading(false);
      queryClient.clear();
    }

    window.addEventListener("auth:session-expired", handleExpired);

    return () => {
      window.removeEventListener("auth:session-expired", handleExpired);
    };
  }, [queryClient]);

  // Log in a user
  const login = useCallback(
    async (data: LoginCredentials): Promise<void> => {
      const { user: nextUser } = await authApi.login(data);
      sessionVersion.current += 1;
      markSessionEstablished();
      setSessionHint();
      setUser(nextUser);
      setLoading(false);
    },
    []
  );

  // Register a new user
  const register = useCallback(
    async (data: RegisterCredentials): Promise<void> => {
      const { user: nextUser } = await authApi.register(data);
      sessionVersion.current += 1;
      markSessionEstablished();
      setSessionHint();
      setUser(nextUser);
      setLoading(false);
    },
    []
  );

  // Complete a Google/GitHub sign-in by exchanging its one-time code
  const completeOAuth = useCallback(
    async (code: string): Promise<void> => {
      const { user: nextUser } = await authApi.exchangeOAuthCode({ code });
      sessionVersion.current += 1;
      markSessionEstablished();
      setSessionHint();
      setUser(nextUser);
      setLoading(false);
    },
    []
  );

  // Update the current user's profile
  const updateProfile = useCallback(
    async (data: ProfileUpdatePayload): Promise<void> => {
      const { user: nextUser } = await authApi.updateProfile(data);
      setUser(nextUser);
    },
    []
  );

  // Log out the current user and clear cached data
  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      sessionVersion.current += 1;
      cancelPendingRefresh();
      clearSessionHint();
      setUser(null);
      setLoading(false);
      queryClient.clear();
    }
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        completeOAuth,
        logout,
        refresh,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to access authentication context
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return ctx;
}