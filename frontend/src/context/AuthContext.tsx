"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { api, removeToken } from "@/services/api";
import { useRouter } from "next/navigation";

interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
  xp: number;
  level: number;
  streak: number;
  last_login?: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (payload: any) => Promise<void>;
  register: (payload: any) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  gainXP: (xp: number, level?: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshUser = async () => {
    try {
      const data = await api.auth.getMe();
      setUser(data);
    } catch (err) {
      console.error("Failed to fetch user:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (payload: any) => {
    setLoading(true);
    try {
      await api.auth.login(payload);
      await refreshUser();
      router.push("/dashboard");
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const register = async (payload: any) => {
    setLoading(true);
    try {
      await api.auth.register(payload);
      // Auto login
      await api.auth.login({ email: payload.email, password: payload.password });
      await refreshUser();
      router.push("/dashboard");
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logout = () => {
    api.auth.logout();
    setUser(null);
    router.push("/");
  };

  const gainXP = (xpEarned: number, newLevel?: number) => {
    if (user) {
      const updatedXp = user.xp + xpEarned;
      const updatedLevel = newLevel || user.level;
      setUser({
        ...user,
        xp: updatedXp,
        level: updatedLevel
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, gainXP }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
