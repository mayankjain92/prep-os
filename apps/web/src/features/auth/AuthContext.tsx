"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { LoginInput, RegisterInput, OAuthLoginInput } from "@prep-os/shared";
import posthog from "posthog-js";

export interface UserStats {
  dsaSolved: number;
  theoryCompleted: number;
  projectsTotal: number;
  projectsCompleted: number;
}

export interface LeetCodeProfile {
  username?: string;
  totalSolved?: number;
  easySolved?: number;
  mediumSolved?: number;
  hardSolved?: number;
  ranking?: number;
  userAvatar?: string;
}

export interface User {
  id: string;
  username?: string;
  email: string;
  authProvider?: string;
  avatarUrl?: string;
  leetcodeProfile?: LeetCodeProfile;
  neetcodeProgress?: {
    solved: string[];
    starred: string[];
  };
  loginDates?: string[];
  currentStreak?: number;
  longestStreak?: number;
  lastLoginDate?: string;
  createdAt?: string;
  stats?: UserStats;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginInput) => Promise<void>;
  register: (credentials: RegisterInput) => Promise<void>;
  oauthLogin: (providerData: OAuthLoginInput) => Promise<void>;
  refreshProfile: () => Promise<void>;
  setUsername: (username: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();
  const queryClient = useQueryClient();

  const fetchProfile = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: User }>("/api/auth/profile");
      if (data?.user) {
        setUser(data.user);
        return data.user;
      }
    } catch (err) {
      console.error("Failed to fetch user profile:", err);
    }
    return null;
  }, []);

  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        const data = await apiFetch<{ user: User }>("/api/auth/profile");
        if (isMounted && data?.user) {
          setUser(data.user);
          if (data.user.id) {
            posthog.identify(data.user.id, { username: data.user.username });
          }
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const completeAuth = useCallback(
    (authedUser: User, eventName: string, eventProps?: Record<string, unknown>) => {
      setUser(authedUser);
      if (authedUser.id) {
        posthog.identify(authedUser.id, { username: authedUser.username });
      }
      posthog.capture(eventName, eventProps);
      router.push("/dashboard");
    },
    [router],
  );

  const login = useCallback(
    async (credentials: LoginInput) => {
      const data = await apiFetch<{ user: User }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
      completeAuth(data.user, "user_logged_in", { login_method: "email" });
    },
    [completeAuth],
  );

  const register = useCallback(
    async (credentials: RegisterInput) => {
      const data = await apiFetch<{ user: User }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
      completeAuth(data.user, "user_registered");
    },
    [completeAuth],
  );

  const oauthLogin = useCallback(
    async (providerData: OAuthLoginInput) => {
      const data = await apiFetch<{ user: User }>("/api/auth/oauth", {
        method: "POST",
        body: JSON.stringify(providerData),
      });
      completeAuth(data.user, "user_oauth_logged_in", {
        provider: providerData.provider,
      });
    },
    [completeAuth],
  );

  const refreshProfile = useCallback(async () => {
    await fetchProfile();
  }, [fetchProfile]);

  const setUsername = useCallback(async (newUsername: string) => {
    const data = await apiFetch<{ message: string; user: User }>("/api/auth/set-username", {
      method: "POST",
      body: JSON.stringify({ username: newUsername }),
    });

    if (data?.user) {
      setUser(data.user);
    }
  }, []);

  const logout = useCallback(async () => {
    posthog.capture("user_logged_out");
    posthog.reset();
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Failed to call logout endpoint:", err);
    }
    queryClient.clear();
    setUser(null);
    router.push("/login");
  }, [queryClient, router]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      login,
      register,
      oauthLogin,
      refreshProfile,
      setUsername,
      logout,
    }),
    [user, isLoading, login, register, oauthLogin, refreshProfile, setUsername, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
