
import { Navigate, Outlet, useLocation } from 'react-router-dom'

export default function ProtectedRoute({ allowedRoles }) {
  const location = useLocation()
  const token = localStorage.getItem('access_token')

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    localStorage.removeItem('user')
  }

  if (!token || !user) {
    return <Navigate to="/" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />
    }

    if (user.role === 'agent') {
      return <Navigate to="/agent" replace />
    }

    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
