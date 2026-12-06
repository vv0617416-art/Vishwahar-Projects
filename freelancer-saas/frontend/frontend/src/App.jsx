import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

import ClientDashboard from "./pages/client/ClientDashboard";
import MyProjects from "./pages/client/MyProjects";
import CreateProject from "./pages/client/CreateProject";
import ProjectDetail from "./pages/client/ProjectDetail";
import ClientPayments from "./pages/client/ClientPayments";

import FreelancerDashboard from "./pages/freelancer/FreelancerDashboard";
import ProfileSetup from "./pages/freelancer/ProfileSetup";
import Portfolio from "./pages/freelancer/Portfolio";
import BrowseProjects from "./pages/freelancer/BrowseProjects";
import ProjectView from "./pages/freelancer/ProjectView";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminProjects from "./pages/admin/AdminProjects";
import AdminContracts from "./pages/admin/AdminContracts";
import AdminTransactions from "./pages/admin/AdminTransactions";

function HomeRedirect() {
  const { user, token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  if (user?.role === "client") return <Navigate to="/client" replace />;
  return <Navigate to="/freelancer" replace />;
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Client */}
          <Route path="/client" element={<ProtectedRoute roles={["client"]}><ClientDashboard /></ProtectedRoute>} />
          <Route path="/client/projects" element={<ProtectedRoute roles={["client"]}><MyProjects /></ProtectedRoute>} />
          <Route path="/client/projects/new" element={<ProtectedRoute roles={["client"]}><CreateProject /></ProtectedRoute>} />
          <Route path="/client/projects/:id" element={<ProtectedRoute roles={["client"]}><ProjectDetail /></ProtectedRoute>} />
          <Route path="/client/payments" element={<ProtectedRoute roles={["client"]}><ClientPayments /></ProtectedRoute>} />

          {/* Freelancer */}
          <Route path="/freelancer" element={<ProtectedRoute roles={["freelancer"]}><FreelancerDashboard /></ProtectedRoute>} />
          <Route path="/freelancer/profile" element={<ProtectedRoute roles={["freelancer"]}><ProfileSetup /></ProtectedRoute>} />
          <Route path="/freelancer/portfolio" element={<ProtectedRoute roles={["freelancer"]}><Portfolio /></ProtectedRoute>} />
          <Route path="/freelancer/browse" element={<ProtectedRoute roles={["freelancer"]}><BrowseProjects /></ProtectedRoute>} />
          <Route path="/freelancer/projects/:id" element={<ProtectedRoute roles={["freelancer"]}><ProjectView /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/projects" element={<ProtectedRoute roles={["admin"]}><AdminProjects /></ProtectedRoute>} />
          <Route path="/admin/contracts" element={<ProtectedRoute roles={["admin"]}><AdminContracts /></ProtectedRoute>} />
          <Route path="/admin/transactions" element={<ProtectedRoute roles={["admin"]}><AdminTransactions /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}
