import { useEffect, useState } from 'react'
import api from '../api/axios'

function AdminAnalytics() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get('/analyticsservice/analytics/overview')
        setStats(response.data)
      } catch (err) {
        setError('Unable to load analytics data.')
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  const cards = stats
    ? [
        { title: 'Total Events', value: stats.total_events, icon: '📅' },
        { title: 'Total Bookings', value: stats.total_bookings, icon: '🎫' },
        { title: 'Confirmed Bookings', value: stats.confirmed_bookings, icon: '✅' },
        { title: 'Pending Bookings', value: stats.pending_bookings, icon: '⏳' },
        { title: 'Cancelled Bookings', value: stats.cancelled_bookings, icon: '❌' },
        { title: 'Total Revenue', value: `₹${stats.total_revenue}`, icon: '💰' },
      ]
    : []

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">

      <div className="mb-8">
        <p className="text-blue-600 font-semibold text-sm uppercase">
          Admin Panel
        </p>

        <h1 className="text-3xl font-bold text-slate-800 mt-2">
          Analytics
        </h1>

        <p className="text-slate-500 mt-2">
          Overview of events, bookings and revenue.
        </p>
      </div>

      {loading && (
        <p className="text-slate-500">Loading analytics...</p>
      )}

      {error && (
        <p className="bg-red-50 text-red-600 p-4 rounded-lg">
          {error}
        </p>
      )}

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {cards.map((card) => (
            <div
              key={card.title}
              className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-slate-500 font-medium">
                  {card.title}
                </h2>

                <span className="text-3xl">
                  {card.icon}
                </span>
              </div>

              <p className="text-3xl font-bold text-blue-600 mt-4">
                {card.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminAnalytics