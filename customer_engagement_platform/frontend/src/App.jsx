import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import Customers from "./pages/customers/Customers";
import Deals from "./pages/deals/Deals";
import Activities from "./pages/activities/Activities";
import Notifications from "./pages/notifications/Notifications";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

const ADMIN = ["Admin"];
const MANAGER_AND_ADMIN = ["Admin", "Sales Manager"];

function ProtectedLayout() {
  return <MainLayout />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/deals" element={<Deals />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/notifications" element={<Notifications />} />

          <Route element={<ProtectedRoute allowedRoles={ADMIN} />}>
            <Route
              path="/users"
              element={
                <div className="rounded-xl bg-white p-6 shadow-sm">
                  <h1 className="text-2xl font-bold">User Management</h1>
                  <p className="mt-2 text-slate-600">
                    Admin-only page. User management functionality is not
                    implemented yet.
                  </p>
                </div>
              }
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={MANAGER_AND_ADMIN} />}>
            <Route
              path="/team"
              element={
                <div className="rounded-xl bg-white p-6 shadow-sm">
                  <h1 className="text-2xl font-bold">Team Members</h1>
                  <p className="mt-2 text-slate-600">
                    Team management functionality is not implemented yet.
                  </p>
                </div>
              }
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={MANAGER_AND_ADMIN} />}>
            <Route
              path="/analytics"
              element={
                <div className="rounded-xl bg-white p-6 shadow-sm">
                  <h1 className="text-2xl font-bold">Analytics</h1>
                  <p className="mt-2 text-slate-600">
                    Analytics page functionality is not implemented yet.
                  </p>
                </div>
              }
            />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
