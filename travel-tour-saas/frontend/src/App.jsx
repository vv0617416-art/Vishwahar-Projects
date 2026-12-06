import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Unauthorized from "./pages/Unauthorized";

import ProtectedRoute from "./components/ProtectedRoute";

// Super Admin
import SuperAdminDashboard from "./pages/superadmin/Dashboard";
import SuperAdminOrganizations from "./pages/superadmin/Organizations";
import SuperAdminUsers from "./pages/superadmin/Users";

// Agency Admin
import AgencyDashboard from "./pages/agency/Dashboard";
import AgencyUsers from "./pages/agency/Users";
import AgencyCustomers from "./pages/agency/Customers";
import AgencyDestinations from "./pages/agency/Destinations";
import AgencyTours from "./pages/agency/Tours";
import AgencyItineraries from "./pages/agency/Itineraries";
import AgencyBookings from "./pages/agency/Bookings";
import AgencyVendors from "./pages/agency/Vendors";
import AgencyBookingServices from "./pages/agency/BookingServices";
import AgencyDocuments from "./pages/agency/Documents";
import AgencyReviews from "./pages/agency/Reviews";

// Travel Agent
import AgentDashboard from "./pages/agent/Dashboard";
import AgentCustomers from "./pages/agent/Customers";
import AgentTours from "./pages/agent/Tours";
import AgentBookings from "./pages/agent/Bookings";
import AgentBookingServices from "./pages/agent/BookingServices";

// Customer
import CustomerDashboard from "./pages/customer/Dashboard";
import CustomerTours from "./pages/customer/Tours";
import CustomerBookings from "./pages/customer/Bookings";
import CustomerPayments from "./pages/customer/Payments";
import CustomerDocuments from "./pages/customer/Documents";
import CustomerReviews from "./pages/customer/Reviews";

// Vendor
import VendorDashboard from "./pages/vendor/Dashboard";
import VendorBookingServices from "./pages/vendor/BookingServices";


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= PUBLIC ROUTES ================= */}

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/unauthorized"
          element={<Unauthorized />}
        />


        {/* ================= SUPER ADMIN ================= */}

        <Route
          path="/superadmin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/superadmin/organizations"
          element={
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <SuperAdminOrganizations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/superadmin/users"
          element={
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <SuperAdminUsers />
            </ProtectedRoute>
          }
        />


        {/* ================= AGENCY ADMIN ================= */}

        <Route
          path="/agency/dashboard"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/users"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyUsers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/customers"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyCustomers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/destinations"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyDestinations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/tours"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyTours />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/itineraries"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyItineraries />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/bookings"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/vendors"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyVendors />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/booking-services"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyBookingServices />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/documents"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyDocuments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agency/reviews"
          element={
            <ProtectedRoute allowedRoles={["agency_admin"]}>
              <AgencyReviews />
            </ProtectedRoute>
          }
        />


        {/* ================= TRAVEL AGENT ================= */}

        <Route
          path="/agent/dashboard"
          element={
            <ProtectedRoute allowedRoles={["travel_agent"]}>
              <AgentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/customers"
          element={
            <ProtectedRoute allowedRoles={["travel_agent"]}>
              <AgentCustomers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/tours"
          element={
            <ProtectedRoute allowedRoles={["travel_agent"]}>
              <AgentTours />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/bookings"
          element={
            <ProtectedRoute allowedRoles={["travel_agent"]}>
              <AgentBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/booking-services"
          element={
            <ProtectedRoute allowedRoles={["travel_agent"]}>
              <AgentBookingServices />
            </ProtectedRoute>
          }
        />


        {/* ================= CUSTOMER ================= */}

        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/tours"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerTours />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/bookings"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/payments"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerPayments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/documents"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerDocuments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/reviews"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerReviews />
            </ProtectedRoute>
          }
        />


        {/* ================= VENDOR ================= */}

        <Route
          path="/vendor/dashboard"
          element={
            <ProtectedRoute allowedRoles={["vendor"]}>
              <VendorDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vendor/booking-services"
          element={
            <ProtectedRoute allowedRoles={["vendor"]}>
              <VendorBookingServices />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;