
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type PropsWithChildren,
  type ReactElement,
} from "react";

import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "../services/auth";
import type {
  LoginCredentials,
  RegisterCredentials,
  User,
} from "../types/auth";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (data: LoginCredentials) => Promise<void>;
  register: (data: RegisterCredentials) => Promise<void>;
  updateProfile: (data: {
    name?: string;
    email?: string;
    avatar?: string;
  }) => Promise<void>;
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
  const [loading, setLoading] = useState<boolean>(true);

  const queryClient = useQueryClient();

  // Refresh the current user's authentication state
  const refresh = useCallback(async (): Promise<void> => {
    try {
      const { user } = await authApi.me();
      setUser(user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Check authentication status when the provider mounts
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { user: currentUser } = await authApi.me();

        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Log in a user
  const login = useCallback(
    async (data: LoginCredentials): Promise<void> => {
      const { user } = await authApi.login(data);
      setUser(user);
    },
    []
  );

  // Register a new user
  const register = useCallback(
    async (data: RegisterCredentials): Promise<void> => {
      const { user } = await authApi.register(data);
      setUser(user);
    },
    []
  );

  // Update the current user's profile
  const updateProfile = useCallback(
    async (data: {
      name?: string;
      email?: string;
      avatar?: string;
    }): Promise<void> => {
      const { user } = await authApi.updateProfile(data);
      setUser(user);
    },
    []
  );

  // Log out the current user and clear cached data
  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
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