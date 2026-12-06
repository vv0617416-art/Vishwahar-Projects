import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const ProtectedRoute = ({ roles = [], children }) => {
  const { isAuthenticated, user } = useAuth();

  // ==========================================
  // NOT LOGGED IN
  // ==========================================

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // ==========================================
  // ROLE CHECK
  // ==========================================

  if (
    roles.length > 0 &&
    !roles.includes(user?.role)
  ) {
    return <Navigate to="/" replace />;
  }

  // ==========================================
  // CHILD ROUTE
  // ==========================================

  if (children) {
    return children;
  }

  return <Outlet />;
};

export default ProtectedRoute;