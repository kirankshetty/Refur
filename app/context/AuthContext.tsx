"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

type User = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  applicableRoles: string[];
  resumeUrl?: string;
  resumeName?: string;
  linkedinProfile?: string;
  linkedinConnected?: boolean;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (identifier: string) => Promise<{ userId: string; emailHint: string | null } | { error: string }>;
  verifyOtp: (userId: string, otp: string) => Promise<{ user: User } | { error: string }>;
  register: (name: string, email: string, mobile: string) => Promise<{ user: User } | { error: string }>;
  updateRoles: (userId: string, roles: string[]) => Promise<{ user: User } | { error: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (identifier: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier }),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error };
    return { userId: data.userId, emailHint: data.emailHint };
  };

  const verifyOtp = async (userId: string, otp: string) => {
    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, otp }),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error };
    setUser(data.user);
    return { user: data.user };
  };

  const register = async (name: string, email: string, mobile: string) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, mobile }),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error };
    return { user: data.user };
  };

  const updateRoles = async (userId: string, roles: string[]) => {
    const res = await fetch("/api/auth/update-roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, roles }),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error };
    setUser(data.user);
    return { user: data.user };
  };

  const logout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, verifyOtp, register, updateRoles, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
