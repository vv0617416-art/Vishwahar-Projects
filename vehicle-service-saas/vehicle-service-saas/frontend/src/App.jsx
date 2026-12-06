import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import ServiceCenters from "./pages/ServiceCenters";
import Vehicles from "./pages/Vehicles";
import Appointments from "./pages/Appointments";
import WorkOrders from "./pages/WorkOrders";
import SpareParts from "./pages/SpareParts";
import Invoices from "./pages/Invoices";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";
import Mechanics from "./pages/Mechanics";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute
              allowedRoles={[
                "admin",
                "service_advisor",
                "mechanic",
                "customer",
              ]}
            >
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin */}

        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Users />
            </ProtectedRoute>
          }
        />

        <Route
          path="/service-centers"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ServiceCenters />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mechanics"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Mechanics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/spare-parts"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <SpareParts />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* Admin + Service Advisor + Customer */}

        <Route
          path="/vehicles"
          element={
            <ProtectedRoute
              allowedRoles={[
                "admin",
                "service_advisor",
                "customer",
              ]}
            >
              <Vehicles />
            </ProtectedRoute>
          }
        />

        <Route
          path="/appointments"
          element={
            <ProtectedRoute
              allowedRoles={[
                "admin",
                "service_advisor",
                "customer",
              ]}
            >
              <Appointments />
            </ProtectedRoute>
          }
        />

        {/* Admin + Customer */}

        <Route
          path="/invoices"
          element={
            <ProtectedRoute
              allowedRoles={[
                "admin",
                "customer",
              ]}
            >
              <Invoices />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payments"
          element={
            <ProtectedRoute
              allowedRoles={[
                "admin",
                "customer",
              ]}
            >
              <Payments />
            </ProtectedRoute>
          }
        />

        {/* Admin + Service Advisor + Mechanic */}

        <Route
          path="/work-orders"
          element={
            <ProtectedRoute
              allowedRoles={[
                "admin",
                "service_advisor",
                "mechanic",
              ]}
            >
              <WorkOrders />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;