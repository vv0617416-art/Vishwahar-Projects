import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Hospitals from "./pages/Hospitals";
import Departments from "./pages/Departments";
import Doctors from "./pages/Doctors";
import Patients from "./pages/Patients";
import Appointments from "./pages/Appointments";
import MedicalRecords from "./pages/MedicalRecords";
import Prescriptions from "./pages/Prescriptions";
import LabTests from "./pages/LabTests";
import Pharmacy from "./pages/Pharmacy";
import Invoices from "./pages/Invoices";
import Payments from "./pages/Payments";
import Subscriptions from "./pages/Subscriptions";
import Users from "./pages/Users";
import MedicineDispense from "./pages/MedicineDispense";
import Reports from "./pages/Reports";

import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/hospitals"
          element={<Hospitals />}
        />

        <Route
          path="/users"
          element={<Users />}
        />

        <Route
          path="/departments"
          element={<Departments />}
        />

        <Route
          path="/doctors"
          element={<Doctors />}
        />

        <Route
          path="/patients"
          element={<Patients />}
        />

        <Route
          path="/appointments"
          element={<Appointments />}
        />

        <Route
          path="/medical-records"
          element={<MedicalRecords />}
        />

        <Route
          path="/prescriptions"
          element={<Prescriptions />}
        />

        <Route
          path="/lab-tests"
          element={<LabTests />}
        />

        <Route
          path="/pharmacy"
          element={<Pharmacy />}
        />

        <Route
          path="/dispense"
          element={<MedicineDispense />}
        />

        <Route
          path="/invoices"
          element={<Invoices />}
        />

        <Route
          path="/payments"
          element={<Payments />}
        />

        <Route
          path="/subscriptions"
          element={<Subscriptions />}
        />

        <Route
          path="/reports"
          element={<Reports />}
        />

      </Route>

      <Route
        path="*"
        element={
          <h1
            style={{
              textAlign: "center",
              marginTop: "100px",
            }}
          >
            404 - Page Not Found
          </h1>
        }
      />

    </Routes>
  );
}

export default App;