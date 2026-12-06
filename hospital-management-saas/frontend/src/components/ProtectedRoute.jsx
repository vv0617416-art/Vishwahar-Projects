import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const roleRoutes = {
    "Super Admin": [
      "/dashboard",
      "/hospitals",
      "/users",
      "/subscriptions",
    ],

    "Hospital Admin": [
      "/dashboard",
      "/users",
      "/departments",
      "/doctors",
      "/patients",
      "/appointments",
      "/medical-records",
      "/prescriptions",
      "/lab-tests",
      "/pharmacy",
      "/dispense",
      "/invoices",
      "/payments",
    ],

    "Doctor": [
      "/dashboard",
      "/appointments",
      "/medical-records",
      "/prescriptions",
      "/lab-tests",
    ],

    "Receptionist": [
      "/dashboard",
      "/patients",
      "/appointments",
      "/invoices",
      "/payments",
    ],

    "Pharmacist": [
      "/dashboard",
      "/pharmacy",
      "/dispense",
    ],

    "Lab Technician": [
      "/dashboard",
      "/lab-tests",
    ],

    "Patient": [
      "/dashboard",
      "/appointments",
      "/prescriptions",
      "/lab-tests",
      "/invoices",
      "/payments",
    ],
  };

  const allowedRoutes = roleRoutes[role] || [];

  if (
    location.pathname !== "/dashboard" &&
    !allowedRoutes.includes(location.pathname)
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;