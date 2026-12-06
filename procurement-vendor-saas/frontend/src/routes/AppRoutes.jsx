
import { Navigate, Route, Routes } from "react-router-dom";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Dashboard from "../pages/dashboard/Dashboard";
import Users from "../pages/users/Users";
import Departments from "../pages/departments/Departments";
import Vendors from "../pages/vendors/Vendors";
import RFQList from "../pages/rfqs/RFQList";
import RFQCreate from "../pages/rfqs/RFQCreate";
import RFQDetails from "../pages/rfqs/RFQDetails";
import Quotations from "../pages/quotations/Quotations";
import QuotationComparison from "../pages/quotations/QuotationComparison";
import PurchaseOrders from "../pages/purchase-orders/PurchaseOrders";
import Notifications from "../pages/notifications/Notifications";
import AuditLogs from "../pages/audit-logs/AuditLogs";
import WebhookLogs from "../pages/webhook-logs/WebhookLogs";

import ProtectedRoute from "../components/common/ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/users" element={<Users />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/vendors" element={<Vendors />} />

          <Route path="/rfqs" element={<RFQList />} />
          <Route path="/rfqs/new" element={<RFQCreate />} />
          <Route path="/rfqs/:rfqId" element={<RFQDetails />} />

          <Route path="/quotations" element={<Quotations />} />
          <Route
            path="/quotations/compare/:rfqId"
            element={<QuotationComparison />}
          />

          <Route path="/purchase-orders" element={<PurchaseOrders />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
          <Route path="/webhook-logs" element={<WebhookLogs />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
