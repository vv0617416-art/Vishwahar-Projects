import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import AdminDashboard from "./pages/AdminDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import HRDashboard from "./pages/HRDashboard";
import CandidateDashboard from "./pages/CandidateDashboard";

import ProtectedRoute from "./components/ProtectedRoute";

import AdminLayout from "./layouts/AdminLayout";
import Organization from "./pages/admin/Organization";
import Subscription from "./pages/admin/Subscription";
import PaymentHistory from "./pages/admin/PaymentHistory";

import RecruiterLayout from "./layouts/RecruiterLayout";
import ManageJobs from "./pages/recruiter/ManageJobs";
import RecruiterApplications from "./pages/recruiter/Applications";
import RecruiterInterviews from "./pages/recruiter/Interviews";
import RecruiterOfferLetters from "./pages/recruiter/OfferLetters";

import HRLayout from "./layouts/HRLayout";
import HRJobs from "./pages/hr/Jobs";
import HRApplications from "./pages/hr/Applications";
import HRInterviews from "./pages/hr/Interviews";
import HROfferLetters from "./pages/hr/OfferLetters";

import CandidateLayout from "./layouts/CandidateLayout";
import AvailableJobs from "./pages/candidate/AvailableJobs";
import MyApplications from "./pages/candidate/MyApplications";
import MyOffers from "./pages/candidate/MyOffers";

function App() {
  return (
    <BrowserRouter>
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
          path="/register"
          element={<Register />}
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute
              allowedRoles={["company_admin"]}
            >
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="organization"
            element={<Organization />}
          />

          <Route
            path="subscription"
            element={<Subscription />}
          />

          <Route
            path="payments"
            element={<PaymentHistory />}
          />
        </Route>

        <Route
          path="/recruiter"
          element={
            <ProtectedRoute
              allowedRoles={["recruiter"]}
            >
              <RecruiterLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="dashboard"
            element={<RecruiterDashboard />}
          />

          <Route
            path="jobs"
            element={<ManageJobs />}
          />

          <Route
            path="applications"
            element={<RecruiterApplications />}
          />

          <Route
            path="interviews"
            element={<RecruiterInterviews />}
          />

          <Route
            path="offers"
            element={<RecruiterOfferLetters />}
          />
        </Route>

        <Route
          path="/hr"
          element={
            <ProtectedRoute
              allowedRoles={["hr_manager"]}
            >
              <HRLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="dashboard"
            element={<HRDashboard />}
          />

          <Route
            path="jobs"
            element={<HRJobs />}
          />

          <Route
            path="applications"
            element={<HRApplications />}
          />

          <Route
            path="interviews"
            element={<HRInterviews />}
          />

          <Route
            path="offers"
            element={<HROfferLetters />}
          />
        </Route>

        <Route
          path="/candidate"
          element={
            <ProtectedRoute
              allowedRoles={["candidate"]}
            >
              <CandidateLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="dashboard"
            element={<CandidateDashboard />}
          />

          <Route
            path="jobs"
            element={<AvailableJobs />}
          />

          <Route
            path="applications"
            element={<MyApplications />}
          />

          <Route
            path="offers"
            element={<MyOffers />}
          />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;