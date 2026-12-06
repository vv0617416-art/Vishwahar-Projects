import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loading from "./Loading";

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  // Check login status
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check user role
  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    if (user.role === "Admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user.role === "Instructor") {
      return <Navigate to="/instructor/dashboard" replace />;
    }

    if (user.role === "Student") {
      return <Navigate to="/student/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;