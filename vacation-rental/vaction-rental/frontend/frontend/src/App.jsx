import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PropertiesPage from './pages/PropertiesPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import BookingPage from './pages/BookingPage'
import HostDashboard from './pages/HostDashboard'
import GuestDashboard from './pages/GuestDashboard'
import CreatePropertyPage from './pages/CreatePropertyPage'
import EditPropertyPage from './pages/EditPropertyPage'
import ReviewPage from './pages/ReviewPage'
import AdminDashboard from './pages/AdminDashboard'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-sand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )

  if (!user) return <Navigate to="/login" replace />

  if (roles && !roles.includes(user.role))
    return <Navigate to="/" replace />

  return children
}

export default function App() {
  return (
    <div className="min-h-screen bg-red-50">
      <Navbar />

      <Routes>
        <Route path="/" element={<Navigate to="/properties" replace />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />

        <Route path="/properties" element={<PropertiesPage />} />

        <Route
          path="/properties/:id"
          element={<PropertyDetailPage />}
        />

        <Route
          path="/book/:id"
          element={
            <ProtectedRoute roles={['guest']}>
              <BookingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/review/:bookingId"
          element={
            <ProtectedRoute roles={['guest']}>
              <ReviewPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/host"
          element={
            <ProtectedRoute roles={['host']}>
              <HostDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/guest"
          element={
            <ProtectedRoute roles={['guest']}>
              <GuestDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/host/property/new"
          element={
            <ProtectedRoute roles={['host']}>
              <CreatePropertyPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/host/property/edit/:id"
          element={
            <ProtectedRoute roles={['host']}>
              <EditPropertyPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </div>
  )
}