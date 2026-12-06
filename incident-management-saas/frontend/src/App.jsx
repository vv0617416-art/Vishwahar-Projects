
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";
import CreateIncident from "./pages/CreateIncident";
import IncidentDetails from "./pages/IncidentDetails";
import Users from "./pages/Users";
import Teams from "./pages/Teams";
import SlaPolicies from "./pages/SlaPolicies";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications";
import WebSocketMonitor from "./pages/WebSocketMonitor";

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="loading-page">Loading...</p>;
  }

  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/incidents/new" element={<CreateIncident />} />
          <Route
            path="/incidents/:incidentId"
            element={<IncidentDetails />}
          />

          {/* Notifications - all authenticated users */}
          <Route
            path="/notifications"
            element={<Notifications />}
          />

          {/* WebSocket Monitor - all authenticated users */}
          <Route
            path="/websocket"
            element={<WebSocketMonitor />}
          />

          {/* Admin and Manager routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={["admin", "manager"]} />
            }
          >
            <Route path="/users" element={<Users />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/sla-policies" element={<SlaPolicies />} />
          </Route>

          {/* Admin-only routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
