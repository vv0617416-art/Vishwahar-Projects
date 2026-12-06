import { Routes, Route } from "react-router-dom";

// Components
import ProtectedRoute from "./components/ProtectedRoute";

// Layout
import MainLayout from "./layouts/MainLayout";

// Auth
import Login from "./pages/Login";
import Register from "./pages/Register";

// Super Admin
import SuperAdminDashboard from "./pages/superadmin/Dashboard";
import Organizations from "./pages/superadmin/Organizations";
import SubscriptionPlans from "./pages/superadmin/SubscriptionPlans";

// Organizer
import OrganizerDashboard from "./pages/organizer/Dashboard";
import Events from "./pages/organizer/Events";
import TicketTypes from "./pages/organizer/TicketTypes";
import EventStaff from "./pages/organizer/EventStaff";
import Subscription from "./pages/organizer/Subscription";
import SubscriptionSuccess from "./pages/organizer/SubscriptionSuccess";

// Customer
import CustomerDashboard from "./pages/customer/Dashboard";
import CustomerEvents from "./pages/customer/Events";
import Bookings from "./pages/customer/Bookings";
import Payments from "./pages/customer/Payments";
import Tickets from "./pages/customer/Tickets";

// Staff
import StaffDashboard from "./pages/staff/Dashboard";
import ScanTicket from "./pages/staff/ScanTicket";


function App() {
  return (
    <Routes>

      {/* =========================
          Authentication
      ========================= */}

      <Route
        path="/"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />


      {/* =========================
          Protected Routes
      ========================= */}

      <Route element={<MainLayout />}>


        {/* =========================
            Super Admin
        ========================= */}

        <Route
          path="/super-admin/dashboard"
          element={
            <ProtectedRoute role="super_admin">
              <SuperAdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/organizations"
          element={
            <ProtectedRoute role="super_admin">
              <Organizations />
            </ProtectedRoute>
          }
        />

        {/* Subscription Plans */}

        <Route
          path="/subscription-plans"
          element={
            <ProtectedRoute role="super_admin">
              <SubscriptionPlans />
            </ProtectedRoute>
          }
        />


        {/* =========================
            Organizer
        ========================= */}

        <Route
          path="/organizer/dashboard"
          element={
            <ProtectedRoute role="organizer">
              <OrganizerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/events"
          element={
            <ProtectedRoute role="organizer">
              <Events />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ticket-types"
          element={
            <ProtectedRoute role="organizer">
              <TicketTypes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/event-staff"
          element={
            <ProtectedRoute role="organizer">
              <EventStaff />
            </ProtectedRoute>
          }
        />

        {/* Organizer Subscription */}

        <Route
          path="/subscription"
          element={
            <ProtectedRoute role="organizer">
              <Subscription />
            </ProtectedRoute>
          }
        />

        {/* Stripe Payment Success */}

        <Route
          path="/subscription-success"
          element={
            <ProtectedRoute role="organizer">
              <SubscriptionSuccess />
            </ProtectedRoute>
          }
        />


        {/* =========================
            Customer
        ========================= */}

        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute role="customer">
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/events"
          element={
            <ProtectedRoute role="customer">
              <CustomerEvents />
            </ProtectedRoute>
          }
        />

        <Route
          path="/bookings"
          element={
            <ProtectedRoute role="customer">
              <Bookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payments"
          element={
            <ProtectedRoute role="customer">
              <Payments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tickets"
          element={
            <ProtectedRoute role="customer">
              <Tickets />
            </ProtectedRoute>
          }
        />


        {/* =========================
            Staff
        ========================= */}

        <Route
          path="/staff/dashboard"
          element={
            <ProtectedRoute role="staff">
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/scan-ticket"
          element={
            <ProtectedRoute role="staff">
              <ScanTicket />
            </ProtectedRoute>
          }
        />

      </Route>

    </Routes>
  );
}

export default App;