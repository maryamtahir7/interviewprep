"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "@/services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // "loading" | "ready"

  const refreshSession = useCallback(async () => {
    try {
      const session = await authService.getSession();
      setUser(session ?? null);
      return session ?? null;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    authService
      .getSession()
      .then((session) => !cancelled && setUser(session ?? null))
      .catch(() => !cancelled && setUser(null))
      .finally(() => !cancelled && setStatus("ready"));
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const account = await authService.login(credentials);
    setUser(account);
    return account;
  }, []);

  const register = useCallback(async (form) => {
    const account = await authService.register(form);
    setUser(account);
    return account;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const updateUser = useCallback((next) => {
    setUser(next);
  }, []);

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      status,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      updateUser,
      refreshSession,
    }),
    [user, status, login, register, logout, updateUser, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
