import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { RequireAuth, RequireInstructor, RequireStudent, RedirectIfLoggedIn } from "./components/Guards";

import AuthPage               from "./pages/AuthPage";
import StudentLayout          from "./layouts/UserLayout";
import InstructorLayout       from "./layouts/AdminLayout";
import CoursesPage            from "./pages/CoursesPage";
import CourseDetailPage       from "./pages/CourseDetailPage";
import LessonWatchPage        from "./pages/LessonWatchPage";
import EnrollmentsPage        from "./pages/EnrollmentsPage";
import BillingPage            from "./pages/BillingPage";
import ProfilePage            from "./pages/ProfilePage";
import AdminCoursesPage       from "./pages/AdminCoursesPage";
import AdminUsersPage         from "./pages/AdminUsersPage";
import AdminDashboardPage     from "./pages/AdminDashboardPage";
import InstructorLessonsPage  from "./pages/InstructorLessonsPage";
import { AdminEnrollmentsPage, AdminSubscriptionsPage } from "./pages/AdminDataPages";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Root */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Auth */}
          <Route path="/login" element={
            <RedirectIfLoggedIn><AuthPage /></RedirectIfLoggedIn>
          } />

          {/* Student Panel — /app/* */}
          <Route path="/app" element={
            <RequireStudent><StudentLayout /></RequireStudent>
          }>
            <Route index element={<Navigate to="courses" replace />} />
            <Route path="courses"                                   element={<CoursesPage />} />
            <Route path="courses/:courseId"                         element={<CourseDetailPage />} />
            <Route path="courses/:courseId/lessons/:lessonId"       element={<LessonWatchPage />} />
            <Route path="enrollments"                               element={<EnrollmentsPage />} />
            <Route path="billing"                                   element={<BillingPage />} />
            <Route path="profile"                                   element={<ProfilePage />} />
          </Route>

          {/* Instructor Panel — /instructor/* */}
          <Route path="/instructor" element={
            <RequireInstructor><InstructorLayout /></RequireInstructor>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"                     element={<AdminDashboardPage />} />
            <Route path="courses"                       element={<AdminCoursesPage />} />
            <Route path="courses/:courseId/lessons"     element={<InstructorLessonsPage />} />
            <Route path="users"                         element={<AdminUsersPage />} />
            <Route path="enrollments"                   element={<AdminEnrollmentsPage />} />
            <Route path="subscriptions"                 element={<AdminSubscriptionsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
