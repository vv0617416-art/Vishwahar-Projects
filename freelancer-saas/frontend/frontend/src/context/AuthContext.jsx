import { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const login = useCallback(async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    if (!res.data.access_token) {
      throw new Error(res.data.message || "Login failed");
    }
    const decoded = decodeJwt(res.data.access_token);
    const userInfo = { user_id: decoded.user_id, role: decoded.role, email };
    localStorage.setItem("token", res.data.access_token);
    localStorage.setItem("user", JSON.stringify(userInfo));
    setToken(res.data.access_token);
    setUser(userInfo);
    return userInfo;
  }, []);

  const register = useCallback(async (full_name, email, password, role) => {
    const res = await api.post("/auth/register", { full_name, email, password, role });
    if (res.data.message !== "User registered successfully") {
      throw new Error(res.data.message || "Registration failed");
    }
    return res.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function decodeJwt(token) {
  const payload = token.split(".")[1];
  const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
  return JSON.parse(json);
}

export function useAuth() {
  return useContext(AuthContext);
}
