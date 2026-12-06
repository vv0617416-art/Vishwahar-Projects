import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import MemberDashboard from "./pages/MemberDashboard";

import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import TaskBoard from "./pages/TaskBoard";
import TaskDetails from "./pages/TaskDetails";
import CreateTask from "./pages/CreateTask";
import TeamManagement from "./pages/TeamManagement";
import Notifications from "./pages/Notifications";
import Analytics from "./pages/Analytics";
import Organizations from "./pages/Organizations";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Common Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/manager/dashboard" element={<ManagerDashboard />} />
        <Route path="/member/dashboard" element={<MemberDashboard />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:projectId" element={<ProjectDetails />} />
        <Route path="/tasks" element={<TaskBoard />} />
        <Route path="/tasks/create" element={<CreateTask />} />
        <Route path="/tasks/:taskId" element={<TaskDetails />} />
        <Route path="/team" element={<TeamManagement />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/analytics" element={<Analytics />} />
      </Route>

      {/* Admin Only Route */}
      <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
        <Route path="/organizations" element={<Organizations />} />
      </Route>

      {/* Invalid Route */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;