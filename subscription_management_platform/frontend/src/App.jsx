
import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Plans from './pages/Plans'
import Subscribe from './pages/Subscribe'
import Payment from './pages/Payment'
import MySubscriptions from './pages/MySubscriptions'
import Notifications from './pages/Notifications'
import Analytics from './pages/Analytics'
import ManagePlans from './pages/ManagePlans'
import Payments from './pages/Payments'

import SidebarLayout from './components/SidebarLayout'
import AdminSubscriptions from './pages/AdminSubscriptions'
import AdminPayments from './pages/AdminPayments'
import Customers from './pages/Customers'

function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Pages with Sidebar */}
      <Route element={<SidebarLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/subscribe/:planId" element={<Subscribe />} />
        <Route path="/payment/:subscriptionId" element={<Payment />} />
        <Route path="/my-subscriptions" element={<MySubscriptions />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/manage-plans" element={<ManagePlans />} />
        <Route
  path="/admin-subscriptions"
  element={<AdminSubscriptions />}
/>
<Route
  path="/admin-payments"
  element={<AdminPayments />}
/>
<Route path="/customers" element={<Customers />} />
      </Route>
    </Routes>
  )
}

export default App
