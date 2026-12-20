import { createContext, useContext, useEffect, useState } from "react";
import { SESSION_FLAG_KEY } from "../api/client";
import { getCurrentUser, userLogout } from "../server/auth/auth";

const AuthContext = createContext(null);

export function getDashboardPathForRole(role) {
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/teacher";
  return "/student";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  // Existing session check
  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      let hasSession = false;
      try {
        hasSession = localStorage.getItem(SESSION_FLAG_KEY) === "1";
      } catch { }

      if (!hasSession) {
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const data = await getCurrentUser();
        if (active) setUser(data.user);
      } catch {
        try {
          localStorage.removeItem(SESSION_FLAG_KEY);
        } catch { }
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    checkAuth();
    return () => {
      active = false;
    };
  }, []);

  // Login success
  const login = (data) => {
    const nextUser = data.user;
    try {
      localStorage.setItem(SESSION_FLAG_KEY, "1");
    } catch { }
    setUser(nextUser);
  };

  // Logout User
  const logout = async () => {
    try {
      await userLogout();
    } finally {
      try {
        localStorage.removeItem(SESSION_FLAG_KEY);
      } catch { }
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile: user,
        authReady: !isLoading,
        login,
        logout,
        isLoading,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
        isStudent: user?.role === "student",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw Error("useAuth must be used inside AuthProvider");
  return ctx;
}
