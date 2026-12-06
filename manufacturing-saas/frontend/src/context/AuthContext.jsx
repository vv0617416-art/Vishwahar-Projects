import { createContext, useState, useEffect } from "react";
import { loginUser, registerUser } from "../api/auth";
import api from "../api/axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    localStorage.getItem("access_token")
  );

  // ==========================================
  // DECODE JWT PAYLOAD
  // ==========================================

  const decodeToken = (accessToken) => {
    try {
      const parts = accessToken.split(".");

      if (parts.length !== 3) {
        return null;
      }

      const base64Url = parts[1];

      const base64 = base64Url
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const padded = base64.padEnd(
        base64.length + ((4 - (base64.length % 4)) % 4),
        "="
      );

      const jsonPayload = decodeURIComponent(
        atob(padded)
          .split("")
          .map(
            (char) =>
              "%" +
              ("00" + char.charCodeAt(0).toString(16)).slice(-2)
          )
          .join("")
      );

      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error("Unable to decode token:", error);
      return null;
    }
  };

  // ==========================================
  // LOAD SAVED USER
  // ==========================================

  useEffect(() => {
    const loadSavedUser = async () => {
      if (!token) {
        setUser(null);
        return;
      }

      try {
        // First check localStorage
        const savedUser = localStorage.getItem("user");

        if (savedUser) {
          setUser(JSON.parse(savedUser));
          return;
        }

        // Decode JWT
        const payload = decodeToken(token);

        if (!payload) {
          return;
        }

        const userId =
          payload.user_id ||
          payload.sub ||
          payload.id;

        // If user ID is available, get complete user
        // information from backend
        if (userId) {
          const response = await api.get(
            `/users/${userId}`
          );

          const userData = response.data;

          localStorage.setItem(
            "user",
            JSON.stringify(userData)
          );

          setUser(userData);
        } else {
          // Fallback to JWT information
          const userData = {
            id: payload.user_id || payload.sub,
            role: payload.role,
            organization_id:
              payload.organization_id || null,
          };

          localStorage.setItem(
            "user",
            JSON.stringify(userData)
          );

          setUser(userData);
        }
      } catch (error) {
        console.error(
          "Unable to load logged-in user:",
          error
        );

        localStorage.removeItem("user");
        setUser(null);
      }
    };

    loadSavedUser();
  }, [token]);

  // ==========================================
  // LOGIN
  // ==========================================

  const login = async (credentials) => {
    const data = await loginUser(credentials);

    const accessToken =
      data.access_token || data.token;

    if (!accessToken) {
      throw new Error(
        "Login response-la access token kidaikkala"
      );
    }

    // Save token first
    localStorage.setItem(
      "access_token",
      accessToken
    );

    setToken(accessToken);

    // ==========================================
    // GET USER INFORMATION
    // ==========================================

    try {
      // If backend directly returns user
      if (data.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        setUser(data.user);
      } else {
        // Decode JWT
        const payload = decodeToken(accessToken);

        const userId =
          payload?.user_id ||
          payload?.sub ||
          payload?.id;

        if (userId) {
          // Get complete user details
          // including organization_id
          const response = await api.get(
            `/users/${userId}`
          );

          const userData = response.data;

          localStorage.setItem(
            "user",
            JSON.stringify(userData)
          );

          setUser(userData);
        } else {
          // Fallback if backend doesn't provide user_id
          const userData = {
            id: payload?.user_id || payload?.sub,
            role: payload?.role || null,
            organization_id:
              payload?.organization_id || null,
          };

          localStorage.setItem(
            "user",
            JSON.stringify(userData)
          );

          setUser(userData);
        }
      }
    } catch (error) {
      console.error(
        "Unable to load user details after login:",
        error
      );

      // Keep login successful even if user
      // details request fails
      const payload = decodeToken(accessToken);

      const fallbackUser = {
        id:
          payload?.user_id ||
          payload?.sub ||
          null,

        role:
          payload?.role ||
          null,

        organization_id:
          payload?.organization_id ||
          null,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(fallbackUser)
      );

      setUser(fallbackUser);
    }

    return data;
  };

  // ==========================================
  // REGISTER
  // ==========================================

  const register = async (userData) => {
    return await registerUser(userData);
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  // ==========================================
  // CONTEXT
  // ==========================================

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};