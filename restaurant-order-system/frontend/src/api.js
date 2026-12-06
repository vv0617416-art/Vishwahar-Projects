import axios from "axios";
import { toast } from "react-toastify";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes("/auth/login")) {
      localStorage.removeItem("access_token");
      toast.error("Session expired. Please login again.", { toastId: "401" });
      setTimeout(() => (window.location.href = "/login"), 800);
    }
    return Promise.reject(err);
  }
);

// Turn any FastAPI error into a readable string
export function errMsg(err, fallback = "Something went wrong") {
  const d = err?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((e) => e.msg).join(", ");
  return fallback;
}

export default api;
