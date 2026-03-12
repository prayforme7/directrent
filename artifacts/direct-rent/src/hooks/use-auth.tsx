import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextType {
  token: string | null;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Global fetch interceptor to attach JWT to generated Orval API hooks
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  const [resource, config] = args;
  const token = localStorage.getItem("directrent_token");
  
  if (token) {
    const newConfig = { ...(config || {}) };
    newConfig.headers = {
      ...newConfig.headers,
      Authorization: `Bearer ${token}`,
    };
    return originalFetch(resource, newConfig);
  }
  
  return originalFetch(...args);
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("directrent_token"));
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem("directrent_user");
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const queryClient = useQueryClient();

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem("directrent_token", newToken);
    localStorage.setItem("directrent_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    queryClient.invalidateQueries();
  };

  const logout = () => {
    localStorage.removeItem("directrent_token");
    localStorage.removeItem("directrent_user");
    setToken(null);
    setUser(null);
    queryClient.clear();
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated: !!token }}>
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
