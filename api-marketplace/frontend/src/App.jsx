import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Dashboard from "./pages/Dashboard";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/Users";
import AdminSubscriptions from "./pages/admin/Subscriptions";
import Revenue from "./pages/admin/Revenue";

import ProviderDashboard from "./pages/apis/ProviderDashboard";
import Marketplace from "./pages/apis/Marketplace";
import ApiForm from "./pages/apis/ApiForm";
import ApiDetails from "./pages/apis/ApiDetails";
import Apis from "./pages/apis/Apis";
import Developers from "./pages/apis/Developers";
import ApiUsage from "./pages/apis/ApiUsage";
import ProviderAnalytics from "./pages/apis/ProviderAnalytics";

import ApiVersions from "./pages/versions/ApiVersions";
import ApiEndpoints from "./pages/endpoints/ApiEndpoints";
import ApiPlans from "./pages/plans/ApiPlans";

import Webhooks from "./pages/webhooks/Webhooks";

import DeveloperDashboard from "./pages/developer/DeveloperDashboard";
import Documentation from "./pages/developer/Documentation";
import ApiDocumentation from "./pages/developer/ApiDocumentation";
import ApiConsole from "./pages/developer/ApiConsole";

import Subscriptions from "./pages/subscriptions/Subscriptions";
import ApiKeys from "./pages/api-keys/ApiKeys";
import Analytics from "./pages/analytics/Analytics";
import Payments from "./pages/payments/Payments";

import ApiReview from "./pages/admin/ApiReview";
import ApprovedApis from "./pages/admin/ApprovedApis";
import PublishedApis from "./pages/admin/PublishedApis";
import AdminAnalytics from "./pages/admin/AdminAnalytics";

/* User Management */
import UserManagement from "./pages/users/Users";

/* Organization Management */
import Organizations from "./pages/organizations/Organizations";
import OrganizationForm from "./pages/organizations/OrganizationForm";
import AuditLogs from "./pages/admin/AuditLogs";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ================= PUBLIC ================= */}

        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* ================= GENERAL ================= */}

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* ================= ADMIN ================= */}

        <Route
          path="/admin"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin/users"
          element={<AdminUsers />}
        />

        <Route
          path="/admin/subscriptions"
          element={<AdminSubscriptions />}
        />

        <Route
          path="/admin/revenue"
          element={<Revenue />}
        />

        <Route
          path="/admin/apis/review"
          element={<ApiReview />}
        />

        <Route
          path="/admin/apis/approved"
          element={<ApprovedApis />}
        />

        <Route
          path="/admin/apis/published"
          element={<PublishedApis />}
        />

        <Route
          path="/admin/analytics"
          element={<AdminAnalytics />}
        />

        {/* ================= USER MANAGEMENT ================= */}

        <Route
          path="/users"
          element={<UserManagement />}
        />

        {/* ================= ORGANIZATION MANAGEMENT ================= */}

        <Route
          path="/organizations"
          element={<Organizations />}
        />

        <Route
          path="/organizations/create"
          element={<OrganizationForm />}
        />

        <Route
          path="/organizations/:organizationId/edit"
          element={<OrganizationForm />}
        />

        {/* ================= PROVIDER ================= */}

        <Route
          path="/provider"
          element={<ProviderDashboard />}
        />

        <Route
          path="/provider/apis"
          element={<Apis />}
        />

        <Route
          path="/provider/developers"
          element={<Developers />}
        />

        <Route
          path="/provider/usage"
          element={<ApiUsage />}
        />

        <Route
          path="/provider/analytics"
          element={<ProviderAnalytics />}
        />

        <Route
          path="/apis/create"
          element={<ApiForm />}
        />

        <Route
          path="/apis/:apiId"
          element={<ApiDetails />}
        />

        <Route
          path="/apis/:apiId/versions"
          element={<ApiVersions />}
        />

        <Route
          path="/api-versions/:versionId/endpoints"
          element={<ApiEndpoints />}
        />

        <Route
          path="/apis/:apiId/plans"
          element={<ApiPlans />}
        />

        <Route
          path="/provider/webhooks"
          element={<Webhooks />}
        />

        {/* ================= DEVELOPER ================= */}

        <Route
          path="/developer"
          element={<DeveloperDashboard />}
        />

        <Route
          path="/developer/marketplace"
          element={<Marketplace />}
        />

        <Route
          path="/developer/documentation"
          element={<Documentation />}
        />

        <Route
          path="/developer/documentation/view"
          element={<ApiDocumentation />}
        />

        <Route
          path="/developer/subscriptions"
          element={<Subscriptions />}
        />

        <Route
          path="/developer/api-keys"
          element={<ApiKeys />}
        />

        <Route
          path="/developer/analytics"
          element={<Analytics />}
        />

        <Route
          path="/developer/payments"
          element={<Payments />}
        />

        <Route
          path="/developer/api-console"
          element={<ApiConsole />}
        />
        <Route
  path="/admin/audit-logs"
  element={<AuditLogs />}
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;