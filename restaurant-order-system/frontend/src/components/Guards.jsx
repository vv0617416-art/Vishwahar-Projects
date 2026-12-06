import { Navigate, Outlet } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export function PrivateRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center">Loading...</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "ADMIN") {
    toast.error("Unauthorized access", { toastId: "unauth" });
    return <Navigate to="/menu" replace />;
  }
  return <Outlet />;
}
