import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [customerCount, setCustomerCount] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [analyticsResponse, customersResponse] = await Promise.all([
          api.get('/analyticsservice/analytics/overview'),
          api.get('/authservice/auth/customers'),
        ])

        setStats(analyticsResponse.data)
        setCustomerCount(customersResponse.data.length)
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load dashboard statistics.'
        )
      }
    }

    fetchDashboardData()
  }, [])

  const cards = stats
    ? [
        {
          title: 'Total Customers',
          value: customerCount,
          icon: '👥',
          color: 'text-purple-600',
          bg: 'bg-purple-50',
        },
        {
          title: 'Total Events',
          value: stats.total_events,
          icon: '📅',
          color: 'text-blue-600',
          bg: 'bg-blue-50',
        },
        {
          title: 'Total Bookings',
          value: stats.total_bookings,
          icon: '🎫',
          color: 'text-indigo-600',
          bg: 'bg-indigo-50',
        },
        {
          title: 'Confirmed Bookings',
          value: stats.confirmed_bookings,
          icon: '✅',
          color: 'text-green-600',
          bg: 'bg-green-50',
        },
        {
          title: 'Pending Bookings',
          value: stats.pending_bookings,
          icon: '⏳',
          color: 'text-yellow-600',
          bg: 'bg-yellow-50',
        },
        {
          title: 'Cancelled Bookings',
          value: stats.cancelled_bookings,
          icon: '❌',
          color: 'text-red-600',
          bg: 'bg-red-50',
        },
        {
          title: 'Total Revenue',
          value: `₹${stats.total_revenue}`,
          icon: '💰',
          color: 'text-emerald-600',
          bg: 'bg-emerald-50',
        },
      ]
    : []

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">

      {/* Header */}
      <div className="mb-8">
        <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
          Admin Panel
        </p>

        <h1 className="text-3xl font-bold text-slate-800 mt-2">
          Admin Dashboard
        </h1>

        <p className="text-slate-500 mt-2">
          Monitor customers, events, bookings and revenue.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Loading */}
      {!stats && !error && (
        <p className="text-slate-500">
          Loading dashboard...
        </p>
      )}

      {/* Statistics Cards */}
      {stats && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {cards.map((card) => (
              <div
                key={card.title}
                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-slate-500 font-medium">
                      {card.title}
                    </h2>

                    <p className={`text-3xl font-bold mt-3 ${card.color}`}>
                      {card.value}
                    </p>
                  </div>

                  <div className={`${card.bg} w-14 h-14 rounded-xl flex items-center justify-center text-2xl`}>
                    {card.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Access */}
          <div className="mt-10">
            <h2 className="text-xl font-bold text-slate-800 mb-5">
              Quick Access
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

              <Link
                to="/customers"
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition"
              >
                <div className="text-3xl mb-3">👥</div>
                <h3 className="font-bold text-slate-800">
                  View Customers
                </h3>
                <p className="text-sm text-slate-500 mt-2">
                  View all registered customers.
                </p>
              </Link>

              <Link
                to="/admin-events"
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition"
              >
                <div className="text-3xl mb-3">📅</div>
                <h3 className="font-bold text-slate-800">
                  Manage Events
                </h3>
                <p className="text-sm text-slate-500 mt-2">
                  View and manage all events.
                </p>
              </Link>

              <Link
                to="/admin-bookings"
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition"
              >
                <div className="text-3xl mb-3">🎫</div>
                <h3 className="font-bold text-slate-800">
                  All Bookings
                </h3>
                <p className="text-sm text-slate-500 mt-2">
                  View all customer bookings.
                </p>
              </Link>

              <Link
                to="/admin-payments"
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition"
              >
                <div className="text-3xl mb-3">💳</div>
                <h3 className="font-bold text-slate-800">
                  All Payments
                </h3>
                <p className="text-sm text-slate-500 mt-2">
                  View all payment records.
                </p>
              </Link>

            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default AdminDashboard