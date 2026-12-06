import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Studios from "./pages/Studios.jsx";
import Trainers from "./pages/Trainers.jsx";
import Members from "./pages/Members.jsx";
import MembershipPlans from "./pages/MembershipPlans.jsx";
import Memberships from "./pages/Memberships.jsx";
import Classes from "./pages/Classes.jsx";
import Bookings from "./pages/Bookings.jsx";
import Attendance from "./pages/Attendance.jsx";
import Workouts from "./pages/Workouts.jsx";
import Payments from "./pages/Payments.jsx";
import NotFound from "./pages/NotFound.jsx";

function Home() {
  const { user } = useAuth();
  if (user?.role === "super_admin" || user?.role === "studio_admin") {
    return (
      <Layout title="Dashboard">
        <Dashboard />
      </Layout>
    );
  }
  return <Navigate to="/classes" replace />;
}

function page(Component, title, roles) {
  return (
    <ProtectedRoute roles={roles}>
      <Layout title={title}>
        <Component />
      </Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <Register />}
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />

      <Route
        path="/studios"
        element={page(Studios, "Studios", ["super_admin", "studio_admin"])}
      />
      <Route
        path="/trainers"
        element={page(Trainers, "Trainers", ["super_admin", "studio_admin"])}
      />
      <Route
        path="/members"
        element={page(Members, "Members", ["super_admin", "studio_admin", "trainer"])}
      />
      <Route
        path="/plans"
        element={page(MembershipPlans, "Membership Plans", ["super_admin", "studio_admin"])}
      />
      <Route
        path="/memberships"
        element={page(Memberships, "Memberships", ["super_admin", "studio_admin", "member"])}
      />
      <Route path="/classes" element={page(Classes, "Classes")} />
      <Route path="/bookings" element={page(Bookings, "Bookings")} />
      <Route path="/attendance" element={page(Attendance, "Attendance")} />
      <Route path="/workouts" element={page(Workouts, "Workout Plans")} />
      <Route path="/payments" element={page(Payments, "Payments")} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
