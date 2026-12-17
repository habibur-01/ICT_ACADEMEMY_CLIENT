import { createContext, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import { getCurrentUser, userLogout } from "../server/auth/auth";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState();
  const [isLoading, setIsLoading] = useState(true);


  // Existing session check 
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await getCurrentUser();
       
        setUser(data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);


  // Login success 
  const login = (data) => {
    const nextUser = data.user;
    console.log("🚀 ~ login ~ nextUser:", nextUser)
    
    setUser(nextUser);
  };

   // Logout User
  const logout = async () => {
    try {
      const res =await userLogout();
      console.log("🚀 ~ logout ~ res:", res)
    } finally {
      setUser(null);
    }
  };
  return (
    <AuthContext.Provider
      value={{
        user,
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
