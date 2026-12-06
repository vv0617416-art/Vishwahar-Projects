import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem("access_token")
  );
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setIsLoadingUser(false);
      return;
    }
    let cancelled = false;
    setIsLoadingUser(true);
    api.get("/auth/me")
      .then((response) => { if (!cancelled) setUser(response.data); })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem("access_token");
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => { if (!cancelled) setIsLoadingUser(false); });
    return () => { cancelled = true; };
  }, [token]);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const accessToken = response.data.access_token;

    if (!accessToken) {
      throw new Error("Access token was not returned by the server.");
    }

    localStorage.setItem("access_token", accessToken);
    setToken(accessToken);

    try {
      const userResponse = await api.get("/auth/me");
      setUser(userResponse.data);
    } catch {
      setUser(null);
    }

    return response.data;
  };

  const register = async (full_name, email, password) => {
    const response = await api.post("/auth/register", {
      full_name,
      email,
      password,
    });

    return response.data;
  };

  const logout = async () => {
    try {
      if (localStorage.getItem("access_token")) await api.post("/auth/logout");
    } catch {
      // Clear the local session even if the auth service is temporarily unavailable.
    } finally {
      localStorage.removeItem("access_token");
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        setUser,
        isAuthenticated: Boolean(token),
        isLoadingUser,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
