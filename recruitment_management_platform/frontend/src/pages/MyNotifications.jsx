import { useEffect, useState } from 'react'
import { Bell, CalendarDays } from 'lucide-react'
import api from '../services/api'

function MyNotifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await api.get('/notifications/my')

        const data = response.data

        setNotifications(
          Array.isArray(data) ? data : data.notifications || []
        )
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load notifications'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()
  }, [])

  if (loading) {
    return (
      <p className="text-slate-600">
        Loading notifications...
      </p>
    )
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-800">
        Notifications
      </h1>

      <p className="mb-6 text-slate-500">
        View your latest recruitment updates.
      </p>

      {error && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
          {error}
        </p>
      )}

      {!error && notifications.length === 0 && (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <Bell
            size={40}
            className="mx-auto mb-3 text-slate-400"
          />

          <p className="text-slate-600">
            No notifications available.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                {notification.title || 'Recruitment Update'}
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                {notification.message ||
                  notification.content ||
                  'You have a new notification.'}
              </p>

              {notification.created_at && (
                <p className="mt-2 text-xs text-slate-400">
                  {new Date(
                    notification.created_at
                  ).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MyNotifications