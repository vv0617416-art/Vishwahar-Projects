
import { Navigate, Outlet } from 'react-router-dom'

export default function PublicRoute() {
  const token = localStorage.getItem('access_token')

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    localStorage.removeItem('user')
  }

  if (token && user?.role) {
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />
    }

    if (user.role === 'agent') {
      return <Navigate to="/agent" replace />
    }

    if (user.role === 'customer') {
      return <Navigate to="/dashboard" replace />
    }
  }

  return <Outlet />
}
