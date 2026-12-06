import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import AdminAnalytics from './pages/AdminAnalytics'
import CustomerDashboard from './pages/CustomerDashboard'
import Events from './pages/Events'
import Payment from './pages/Payment'
import MyBookings from './pages/MyBookings'
import Notifications from './pages/Notifications'
import AdminEvents from './pages/AdminEvents'
import Customers from './pages/Customers'
import AllBookings from './pages/AllBookings'
import AdminPayments from './pages/AdminPayments'

import Sidebar from './components/Sidebar'
import ProtectedRoute from './components/ProtectedRoute'

function AppLayout() {
  const location = useLocation()

  const isAuthPage = ['/', '/register'].includes(location.pathname)

  return (
    <div className="flex min-h-screen">
      {!isAuthPage && <Sidebar />}

      <main className="flex-1 min-w-0">
        <Routes>
          {/* Authentication */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Dashboard */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRole="Admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Analytics */}
          <Route
            path="/admin-analytics"
            element={
              <ProtectedRoute allowedRole="Admin">
                <AdminAnalytics />
              </ProtectedRoute>
            }
          />

          {/* Admin Events */}
          <Route
            path="/admin-events"
            element={
              <ProtectedRoute allowedRole="Admin">
                <AdminEvents />
              </ProtectedRoute>
            }
          />

          {/* Admin Customers */}
          <Route
            path="/customers"
            element={
              <ProtectedRoute allowedRole="Admin">
                <Customers />
              </ProtectedRoute>
            }
          />

          {/* Admin All Bookings */}
          <Route
            path="/admin-bookings"
            element={
              <ProtectedRoute allowedRole="Admin">
                <AllBookings />
              </ProtectedRoute>
            }
          />

          {/* Admin All Payments */}
          <Route
            path="/admin-payments"
            element={
              <ProtectedRoute allowedRole="Admin">
                <AdminPayments />
              </ProtectedRoute>
            }
          />

          {/* Customer Dashboard */}
          <Route
            path="/customer-dashboard"
            element={
              <ProtectedRoute allowedRole="Customer">
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Customer Events */}
          <Route
            path="/events"
            element={
              <ProtectedRoute allowedRole="Customer">
                <Events />
              </ProtectedRoute>
            }
          />

          {/* Customer Payment */}
          <Route
            path="/payment"
            element={
              <ProtectedRoute allowedRole="Customer">
                <Payment />
              </ProtectedRoute>
            }
          />

          {/* Customer Bookings */}
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute allowedRole="Customer">
                <MyBookings />
              </ProtectedRoute>
            }
          />

          {/* Customer Notifications */}
          <Route
            path="/notifications"
            element={
              <ProtectedRoute allowedRole="Customer">
                <Notifications />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}

export default App