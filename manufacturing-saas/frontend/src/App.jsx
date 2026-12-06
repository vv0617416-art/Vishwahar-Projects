import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/Dashboard";

import Users from "./pages/users/Users";
import Products from "./pages/products/Products";
import Organizations from "./pages/organizations/Organizations";
import Materials from "./pages/materials/Materials";
import BillOfMaterials from "./pages/bom/BillOfMaterials";
import Machines from "./pages/machines/Machines";

import ProductionOrders from "./pages/production/ProductionOrders";
import ProductionBatches from "./pages/production/ProductionBatches";

import QualityInspections from "./pages/quality/QualityInspections";
import QualityParameters from "./pages/quality/QualityParameters";
import Defects from "./pages/quality/Defects";
import Rework from "./pages/quality/Rework";

import Inventory from "./pages/inventory/Inventory";
import Analytics from "./pages/analytics/Analytics";
import Reports from "./pages/reports/Reports";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

// ==========================================
// ROLE BASED ROUTE
// ==========================================

function RoleRoute({ roles, children }) {
  return (
    <ProtectedRoute roles={roles}>
      {children}
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>

      {/* ======================================
          PUBLIC ROUTES
      ======================================= */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      {/* ======================================
          ALL PROTECTED ROUTES
      ======================================= */}

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>

          {/* ==================================
              DASHBOARD
          =================================== */}

          <Route
            path="/"
            element={<Dashboard />}
          />

          {/* ==================================
              MANAGEMENT
          =================================== */}

          <Route
            path="/users"
            element={
              <RoleRoute
                roles={["super_admin"]}
              >
                <Users />
              </RoleRoute>
            }
          />

          <Route
            path="/organizations"
            element={
              <RoleRoute
                roles={["super_admin"]}
              >
                <Organizations />
              </RoleRoute>
            }
          />

          <Route
            path="/products"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "production_manager",
                  "quality_manager",
                  "inventory_manager",
                ]}
              >
                <Products />
              </RoleRoute>
            }
          />

          <Route
            path="/materials"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "inventory_manager",
                  "production_manager",
                ]}
              >
                <Materials />
              </RoleRoute>
            }
          />

          <Route
            path="/bom"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "production_manager",
                  "inventory_manager",
                ]}
              >
                <BillOfMaterials />
              </RoleRoute>
            }
          />

          <Route
            path="/machines"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "production_manager",
                ]}
              >
                <Machines />
              </RoleRoute>
            }
          />

          {/* ==================================
              PRODUCTION
          =================================== */}

          <Route
            path="/production-orders"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "production_manager",
                  "operator",
                ]}
              >
                <ProductionOrders />
              </RoleRoute>
            }
          />

          <Route
            path="/production-batches"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "production_manager",
                  "operator",
                ]}
              >
                <ProductionBatches />
              </RoleRoute>
            }
          />

          {/* ==================================
              QUALITY
          =================================== */}

          <Route
            path="/quality-inspections"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "quality_manager",
                  "operator",
                ]}
              >
                <QualityInspections />
              </RoleRoute>
            }
          />

          <Route
            path="/quality-parameters"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "quality_manager",
                ]}
              >
                <QualityParameters />
              </RoleRoute>
            }
          />

          <Route
            path="/defects"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "quality_manager",
                  "operator",
                ]}
              >
                <Defects />
              </RoleRoute>
            }
          />

          <Route
            path="/rework"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "quality_manager",
                  "production_manager",
                  "operator",
                ]}
              >
                <Rework />
              </RoleRoute>
            }
          />

          {/* ==================================
              INVENTORY
          =================================== */}

          <Route
            path="/inventory"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "inventory_manager",
                  "production_manager",
                ]}
              >
                <Inventory />
              </RoleRoute>
            }
          />

          {/* ==================================
              ANALYTICS
          =================================== */}

          <Route
            path="/analytics"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "production_manager",
                  "quality_manager",
                  "inventory_manager",
                ]}
              >
                <Analytics />
              </RoleRoute>
            }
          />

          {/* ==================================
              REPORTS
          =================================== */}

          <Route
            path="/reports"
            element={
              <RoleRoute
                roles={[
                  "super_admin",
                  "production_manager",
                  "quality_manager",
                  "inventory_manager",
                ]}
              >
                <Reports />
              </RoleRoute>
            }
          />

        </Route>
      </Route>

      {/* ======================================
          UNKNOWN ROUTES
      ======================================= */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
}