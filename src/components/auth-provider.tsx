"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import apiClient from "@/lib/api-client";
import {
  AdminAuthUser,
  consumeHashAuthToken,
  getAdminToken,
  setAdminToken,
} from "@/lib/auth";

interface AuthContextValue {
  user: AdminAuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: async () => undefined,
  logout: () => undefined,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminAuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const hashToken = consumeHashAuthToken();
    const token = hashToken || getAdminToken();

    if (!token) {
      setLoading(false);
      if (pathname !== "/login") {
        router.replace("/login");
      }
      return;
    }

    apiClient
      .get<AdminAuthUser>("/api/bot/auth/me")
      .then((u) => {
        setUser(u);
        if (pathname === "/login") {
          router.replace("/dashboard");
        }
      })
      .catch(() => {
        setAdminToken(null);
        setUser(null);
        if (pathname !== "/login") {
          router.replace("/login");
        }
      })
      .finally(() => setLoading(false));
  }, [pathname, router]);

  const login = async (email: string, password: string) => {
    const res = await apiClient.post<{ token: string; user: AdminAuthUser }>(
      "/api/bot/auth/login",
      { email, password }
    );
    setAdminToken(res.token);
    setUser(res.user);
    router.replace("/dashboard");
  };

  const logout = () => {
    setAdminToken(null);
    setUser(null);
    router.replace("/login");
  };

  if (pathname !== "/login" && (loading || !user)) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Verifying CeyRaa Admin session...</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AuthContext);
}
