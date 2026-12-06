import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import { defaultRouteForRole } from "./utils/nav";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Organizations from "./pages/Organizations";
import Warehouses from "./pages/Warehouses";
import Employees from "./pages/Employees";
import Suppliers from "./pages/Suppliers";
import Products from "./pages/Products";
import PurchaseOrders from "./pages/PurchaseOrders";
import SalesOrders from "./pages/SalesOrders";
import StockTransfers from "./pages/StockTransfers";
import Payments from "./pages/Payments";

// Wraps a page with auth + role checks, then the shared sidebar layout.
function Protected({ roles, children }) {
  return (
    <ProtectedRoute roles={roles}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

// Sends a signed-in user to the first page their role can see.
function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={defaultRouteForRole(user.role)} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/dashboard"
        element={
          <Protected roles={["organization_admin", "sales_executive"]}>
            <Dashboard />
          </Protected>
        }
      />

      <Route
        path="/organizations"
        element={
          <Protected roles={["organization_admin"]}>
            <Organizations />
          </Protected>
        }
      />

      <Route
        path="/warehouses"
        element={
          <Protected roles={["organization_admin", "warehouse_manager"]}>
            <Warehouses />
          </Protected>
        }
      />

      <Route
        path="/employees"
        element={
          <Protected roles={["organization_admin"]}>
            <Employees />
          </Protected>
        }
      />

      <Route
        path="/suppliers"
        element={
          <Protected roles={["organization_admin"]}>
            <Suppliers />
          </Protected>
        }
      />

      <Route
        path="/products"
        element={
          <Protected roles={["organization_admin", "warehouse_manager"]}>
            <Products />
          </Protected>
        }
      />

      <Route
        path="/purchase-orders"
        element={
          <Protected roles={["organization_admin", "warehouse_manager", "supplier"]}>
            <PurchaseOrders />
          </Protected>
        }
      />

      <Route
        path="/sales-orders"
        element={
          <Protected roles={["organization_admin", "sales_executive"]}>
            <SalesOrders />
          </Protected>
        }
      />

      <Route
        path="/stock-transfers"
        element={
          <Protected roles={["organization_admin", "warehouse_manager"]}>
            <StockTransfers />
          </Protected>
        }
      />

      <Route
        path="/payments"
        element={
          <Protected roles={["organization_admin", "sales_executive"]}>
            <Payments />
          </Protected>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
