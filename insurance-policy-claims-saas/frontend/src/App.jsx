import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login";

import CompanyAdminDashboard
  from "./pages/companyadmin/Dashboard";

import PolicyPlans
  from "./pages/companyadmin/PolicyPlans";

import Users
  from "./pages/companyadmin/Users";

import Claims
  from "./pages/companyadmin/Claims";

import Surveys
  from "./pages/companyadmin/Surveys";

import Settlements
  from "./pages/companyadmin/Settlements";


import SurveyorDashboard
  from "./pages/surveyor/Dashboard";


import CustomerDashboard
  from "./pages/customer/Dashboard";

import CustomerPolicies
  from "./pages/customer/Policies";

import CustomerPurchasePolicy
  from "./pages/customer/PurchasePolicy";

import CustomerClaims
  from "./pages/customer/Claims";

import CustomerIdentity
  from "./pages/customer/Identity";


import AgentDashboard
  from "./pages/agent/Dashboard";

import AgentCustomers
  from "./pages/agent/Customers";

import AgentPolicyPlans
  from "./pages/agent/PolicyPlans";

import AgentSellPolicy
  from "./pages/agent/SellPolicy";

import AgentRenewals
  from "./pages/agent/Renewals";

import AgentClaims
  from "./pages/agent/Claims";


import SuperAdminDashboard
  from "./pages/superadmin/Dashboard";


function App() {

  return (

    <BrowserRouter>

      <Routes>


        {/* =========================
            DEFAULT
        ========================= */}

        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />


        {/* =========================
            LOGIN
        ========================= */}

        <Route
          path="/login"
          element={<Login />}
        />


        {/* =========================
            COMPANY ADMIN
        ========================= */}

        <Route
          path="/company-admin"
          element={
            <CompanyAdminDashboard />
          }
        />

        <Route
          path="/company-admin/policies"
          element={
            <PolicyPlans />
          }
        />

        <Route
          path="/company-admin/users"
          element={
            <Users />
          }
        />

        <Route
          path="/company-admin/claims"
          element={
            <Claims />
          }
        />

        <Route
          path="/company-admin/surveys"
          element={
            <Surveys />
          }
        />

        <Route
          path="/company-admin/settlements"
          element={
            <Settlements />
          }
        />


        {/* =========================
            SUPER ADMIN
        ========================= */}

        <Route
          path="/super-admin"
          element={
            <SuperAdminDashboard />
          }
        />


        {/* =========================
            AGENT
        ========================= */}

        <Route
          path="/agent"
          element={
            <AgentDashboard />
          }
        />

        <Route
          path="/agent/customers"
          element={
            <AgentCustomers />
          }
        />

        <Route
          path="/agent/policy-plans"
          element={
            <AgentPolicyPlans />
          }
        />

        <Route
          path="/agent/sell-policy"
          element={
            <AgentSellPolicy />
          }
        />

        <Route
          path="/agent/renewals"
          element={
            <AgentRenewals />
          }
        />

        <Route
          path="/agent/claims"
          element={
            <AgentClaims />
          }
        />


        {/* =========================
            CUSTOMER
        ========================= */}

        <Route
          path="/customer"
          element={
            <CustomerDashboard />
          }
        />

        <Route
          path="/customer/policies"
          element={
            <CustomerPolicies />
          }
        />

        <Route
          path="/customer/purchase-policy"
          element={
            <CustomerPurchasePolicy />
          }
        />

        <Route
          path="/customer/claims"
          element={
            <CustomerClaims />
          }
        />

        <Route
          path="/customer/identity"
          element={
            <CustomerIdentity />
          }
        />


        {/* =========================
            SURVEYOR
        ========================= */}

        <Route
          path="/surveyor"
          element={
            <SurveyorDashboard />
          }
        />


        {/* =========================
            UNKNOWN ROUTE
        ========================= \*/}

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;