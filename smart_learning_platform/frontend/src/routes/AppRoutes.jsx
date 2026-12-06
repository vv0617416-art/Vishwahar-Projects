
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "../components/ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// Admin Pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import Users from "../pages/admin/Users";
import Courses from "../pages/admin/Courses";
import Enrollments from "../pages/admin/Enrollments";
import Assessments from "../pages/admin/Assessments";
import AdminNotifications from "../pages/admin/Notifications";
import Analytics from "../pages/admin/Analytics";

// Instructor Pages
import InstructorDashboard from "../pages/instructor/InstructorDashboard";
import MyCourses from "../pages/instructor/MyCourses";
import CreateCourse from "../pages/instructor/CreateCourse";
import CreateAssessment from "../pages/instructor/CreateAssessment";

// Student Pages
import StudentDashboard from "../pages/student/StudentDashboard";
import ExploreCourses from "../pages/student/ExploreCourses";
import MyEnrollments from "../pages/student/MyEnrollments";
import StudentAssessments from "../pages/student/Assessments";
import StudentNotifications from "../pages/student/Notifications";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />

          <Route path="/admin/users" element={<Users />} />

          <Route path="/admin/courses" element={<Courses />} />

          <Route
            path="/admin/enrollments"
            element={<Enrollments />}
          />

          <Route
            path="/admin/assessments"
            element={<Assessments />}
          />

          <Route
            path="/admin/notifications"
            element={<AdminNotifications />}
          />

          <Route
            path="/admin/analytics"
            element={<Analytics />}
          />
        </Route>
      </Route>

      {/* Instructor Routes */}
      <Route element={<ProtectedRoute allowedRoles={["Instructor"]} />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/instructor/dashboard"
            element={<InstructorDashboard />}
          />

          <Route
            path="/instructor/courses"
            element={<MyCourses />}
          />

          <Route
            path="/instructor/courses/create"
            element={<CreateCourse />}
          />

          <Route
            path="/instructor/assessments/create"
            element={<CreateAssessment />}
          />
        </Route>
      </Route>

      {/* Student Routes */}
      <Route element={<ProtectedRoute allowedRoles={["Student"]} />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/student/dashboard"
            element={<StudentDashboard />}
          />

          <Route
            path="/student/courses"
            element={<ExploreCourses />}
          />

          <Route
            path="/student/enrollments"
            element={<MyEnrollments />}
          />

          <Route
            path="/student/assessments"
            element={<StudentAssessments />}
          />

          <Route
            path="/student/notifications"
            element={<StudentNotifications />}
          />
        </Route>
      </Route>

      {/* Unknown Routes */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
