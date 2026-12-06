import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "react-toastify";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("current_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("current_user");
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((response) => {
        setUser(response.data);
        localStorage.setItem(
          "current_user",
          JSON.stringify(response.data)
        );
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem("access_token");
        localStorage.removeItem("current_user");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  async function login(credentials) {
    const response = await api.post("/auth/login", credentials);

    const token = response.data.access_token;

    if (!token) {
      throw new Error("Access token was not returned by the backend.");
    }

    localStorage.setItem("access_token", token);

    try {
      const userResponse = await api.get("/auth/me");

      setUser(userResponse.data);

      localStorage.setItem(
        "current_user",
        JSON.stringify(userResponse.data)
      );

      return userResponse.data;
    } catch (error) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("current_user");
      throw error;
    }
  }

  async function register(userData) {
    const response = await api.post("/auth/register", userData);

    return response.data;
  }

  function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("current_user");

    setUser(null);

    toast.success("You have logged out successfully.");
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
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