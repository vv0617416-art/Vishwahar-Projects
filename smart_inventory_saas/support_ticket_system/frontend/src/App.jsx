
import { Navigate, Route, Routes } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'

import CustomerDashboard from './pages/CustomerDashboard'
import CustomerCreateTicket from './pages/CustomerCreateTicket'
import CustomerTickets from './pages/CustomerTickets'
import CustomerNotifications from './pages/CustomerNotifications'

import AdminDashboard from './pages/AdminDashboard'
import AdminTickets from './pages/AdminTickets'
import AdminAgents from './pages/AdminAgents'
import AdminAnalytics from './pages/AdminAnalytics'
import AdminNotifications from './pages/AdminNotifications'

import AgentDashboard from './pages/AgentDashboard'
import AgentTickets from './pages/AgentTickets'
import AgentNotifications from './pages/AgentNotifications'

import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route element={<PublicRoute />}>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Customer pages */}
      <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
        <Route element={<Layout role="customer" />}>
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route
            path="/dashboard/create-ticket"
            element={<CustomerCreateTicket />}
          />
          <Route
            path="/dashboard/tickets"
            element={<CustomerTickets />}
          />
          <Route
            path="/dashboard/notifications"
            element={<CustomerNotifications />}
          />
        </Route>
      </Route>

      {/* Agent pages */}
      <Route element={<ProtectedRoute allowedRoles={['agent']} />}>
        <Route element={<Layout role="agent" />}>
          <Route path="/agent" element={<AgentDashboard />} />
          <Route path="/agent/tickets" element={<AgentTickets />} />
          <Route
            path="/agent/notifications"
            element={<AgentNotifications />}
          />
        </Route>
      </Route>

      {/* Admin pages */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<Layout role="admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/tickets" element={<AdminTickets />} />
          <Route path="/admin/agents" element={<AdminAgents />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route
            path="/admin/notifications"
            element={<AdminNotifications />}
          />
        </Route>
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
