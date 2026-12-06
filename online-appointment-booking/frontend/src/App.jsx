import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Services from "./pages/services/Services";
import ServiceDetails from "./pages/services/ServiceDetails";

import BookAppointment from "./pages/appointments/BookAppointment";
import Appointments from "./pages/appointments/Appointments";
import AppointmentDetails from "./pages/appointments/AppointmentDetails";

import AdminServices from "./pages/admin/AdminServices";
import AdminAppointments from "./pages/admin/AdminAppointments";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPayments from "./pages/admin/AdminPayments";
function App() {
  return (
    <>
      <Navbar />

      <Routes>

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Customer */}
        <Route
          path="/services"
          element={
            <ProtectedRoute role="CUSTOMER">
              <Services />
            </ProtectedRoute>
          }
        />

        <Route
          path="/services/:id"
          element={
            <ProtectedRoute role="CUSTOMER">
              <ServiceDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/book/:serviceId"
          element={
            <ProtectedRoute role="CUSTOMER">
              <BookAppointment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/appointments"
          element={
            <ProtectedRoute role="CUSTOMER">
              <Appointments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/appointments/:id"
          element={
            <ProtectedRoute role="CUSTOMER">
              <AppointmentDetails />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/services"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminServices />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/appointments"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminAppointments />
            </ProtectedRoute>
          }
        />

        <Route
  path="/admin/payments"
  element={
    <ProtectedRoute role="ADMIN">
      <AdminPayments />
    </ProtectedRoute>
  }
/>

      </Routes>
    </>
  );
}

export default App;