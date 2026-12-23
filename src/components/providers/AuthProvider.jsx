"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "@/lib/axios";
import { endpoints } from "@/lib/endpoints";

const AuthContext = createContext(null);

function extractToken(res) {
  return (
    res?.data?.tokens?.accessToken ||
    res?.data?.accessToken ||
    res?.data?.token ||
    res?.tokens?.accessToken ||
    res?.accessToken ||
    res?.token ||
    null
  );
}

function extractRefreshToken(res) {
  return (
    res?.data?.tokens?.refreshToken ||
    res?.data?.refreshToken ||
    res?.tokens?.refreshToken ||
    res?.refreshToken ||
    null
  );
}

function extractUser(res) {
  return (
    res?.data?.user ||
    res?.data?.profile ||
    res?.user ||
    res?.profile ||
    (res?.data?.email ? res.data : null)
  );
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
    }
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (typeof window === "undefined") return null;

    try {
      const { data } = await api.get(endpoints.usersMe);
      const nextUser = extractUser(data);
      if (nextUser) {
        localStorage.setItem("user", JSON.stringify(nextUser));
        setUser(nextUser);
        return nextUser;
      }
      setUser(null);
      return null;
    } catch (err) {
      if (err?.response?.status === 401) {
        clearSession();
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  const refreshAccessToken = useCallback(async () => {
    if (typeof window === "undefined") return null;
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return null;

    try {
      const { data } = await api.post(endpoints.refresh, { refreshToken });
      const accessToken = extractToken(data);
      const newRefreshToken = extractRefreshToken(data);
      if (accessToken) {
        localStorage.setItem("token", accessToken);
        if (newRefreshToken) localStorage.setItem("refreshToken", newRefreshToken);
        return accessToken;
      }
      return null;
    } catch (err) {
      clearSession();
      return null;
    }
  }, [clearSession]);

  useEffect(() => {
    const cached = typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (cached) {
      try {
        setUser(JSON.parse(cached));
      } catch {
        setUser(null);
      }
    }
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (resOrToken, initialUser) => {
      const token =
        typeof resOrToken === "string" ? resOrToken : extractToken(resOrToken);
      const refreshToken =
        typeof resOrToken === "string" ? null : extractRefreshToken(resOrToken);
      const resolvedUser =
        initialUser ||
        (typeof resOrToken === "object" ? extractUser(resOrToken) : null);

      if (typeof window !== "undefined") {
        if (token) localStorage.setItem("token", token);
        if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
        if (resolvedUser) localStorage.setItem("user", JSON.stringify(resolvedUser));
      }

      if (resolvedUser) {
        setUser(resolvedUser);
        setIsLoading(false);
        return resolvedUser;
      }

      setIsLoading(true);
      return await refreshUser();
    },
    [refreshUser],
  );

  const logout = useCallback(async () => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          await api.post(endpoints.logout);
        } catch (err) {
          console.warn("Logout API failed:", err);
        }
      }
    }
    clearSession();
  }, [clearSession]);

  const updateUserState = useCallback((nextUser) => {
    if (!nextUser) return;
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(nextUser));
    }
    setUser(nextUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        refreshUser,
        updateUserState,
        refreshAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}