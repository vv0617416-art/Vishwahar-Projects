import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingBlock } from "./ui";

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <LoadingBlock label="Checking your session…" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper px-6">
        <div className="text-center max-w-sm">
          <p className="font-mono text-xs uppercase tracking-widest text-danger mb-2">
            403 — Restricted
          </p>
          <h1 className="font-display text-xl font-semibold text-text mb-2">
            Not available for your role
          </h1>
          <p className="text-sm text-text-muted">
            This area isn't part of what a {user.role.replaceAll("_", " ")}{" "}
            manages. Use the sidebar to get back to something you can work with.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
