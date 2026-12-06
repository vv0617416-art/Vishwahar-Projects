import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RequireAuth({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

export function RequireInstructor({ children }) {
  const { token, user } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (user?.role !== "instructor") return <Navigate to="/app/courses" replace />;
  return children;
}

export function RequireStudent({ children }) {
  const { token, user } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (user?.role === "instructor") return <Navigate to="/instructor/dashboard" replace />;
  return children;
}

export function RedirectIfLoggedIn({ children }) {
  const { token, user } = useAuth();
  if (token && user) {
    return <Navigate to={user.role === "instructor" ? "/instructor/dashboard" : "/app/courses"} replace />;
  }
  return children;          
}
