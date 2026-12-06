import { useEffect, useState } from 'react'
import api from '../api/axios'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}')

        const response = await api.get(
          `/notificationservice/notifications/my?user_id=${user.id}`
        )

        setNotifications(
          Array.isArray(response.data) ? response.data : []
        )
      } catch (err) {
        setError('Unable to load notifications.')
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        My Notifications
      </h1>

      <p className="text-gray-500 mb-8">
        View your booking notifications
      </p>

      {loading && <p>Loading notifications...</p>}

      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && notifications.length === 0 && (
        <p>No notifications found.</p>
      )}

      <div className="space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className="bg-white p-6 rounded-xl shadow"
          >
            <h2 className="text-lg font-bold text-blue-600 mb-2">
              {notification.subject}
            </h2>

            <p className="text-gray-700 mb-3">
              {notification.message}
            </p>

            <p className="text-sm text-gray-500">
              Type: {notification.notification_type}
            </p>

            <p className="text-sm text-gray-500">
              Status: {notification.status}
            </p>

            <p className="text-sm text-gray-500">
              {notification.created_at
                ? new Date(notification.created_at).toLocaleString()
                : 'N/A'}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Notifications