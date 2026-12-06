
import { useEffect, useState } from 'react'
import api from '../services/api'
import {
  LayoutDashboard,
  User,
  ShieldCheck,
} from 'lucide-react'

function Dashboard() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('access_token')

        const response = await api.get('/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        setUser(response.data)
      } catch (error) {
        console.error('Unable to fetch user:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  if (loading) {
    return <p className="text-gray-500">Loading dashboard...</p>
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Dashboard
        </h1>

        <p className="mt-2 text-gray-500">
          Welcome back to your Subscription Management Platform.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
            <User className="text-blue-600" size={25} />
          </div>

          <h2 className="text-lg font-semibold text-gray-800">
            Welcome, {user?.name}
          </h2>

          <p className="mt-2 text-gray-500">
            {user?.email}
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
            <ShieldCheck className="text-green-600" size={25} />
          </div>

          <h2 className="text-lg font-semibold text-gray-800">
            Account Role
          </h2>

          <p className="mt-2 text-gray-500">
            {user?.role}
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="text-blue-600" size={25} />

          <h2 className="text-xl font-semibold text-gray-800">
            Overview
          </h2>
        </div>

        {user?.role === 'Admin' ? (
          <p className="mt-4 text-gray-600">
            Manage subscription plans, monitor payments, view customers
            and track platform analytics from the sidebar.
          </p>
        ) : (
          <p className="mt-4 text-gray-600">
            Explore available plans, manage your subscriptions,
            view payment history and check notifications from the sidebar.
          </p>
        )}
      </div>
    </div>
  )
}

export default Dashboard
