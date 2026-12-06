
import { useEffect, useState } from 'react'
import api from '../services/api'

export default function AgentNotifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchNotifications = async () => {
    try {
      setError('')
      const response = await api.get('/notifications/')
      setNotifications(
        Array.isArray(response.data)
          ? response.data
          : response.data.notifications || []
      )
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Failed to load notifications.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`)
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, is_read: true } : item
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Failed to mark notification as read.'
      )
    }
  }

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">My Notifications</h1>
      <p className="mb-6 text-gray-500">
        View updates about your assigned tickets.
      </p>

      {loading && <p>Loading notifications...</p>}

      {error && (
        <p className="mb-4 text-red-600">{error}</p>
      )}

      {!loading && !error && notifications.length === 0 && (
        <div className="rounded-lg border bg-white p-6 text-gray-500">
          No notifications available.
        </div>
      )}

      <div className="space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`rounded-lg border p-4 ${
              notification.is_read
                ? 'bg-white'
                : 'border-blue-200 bg-blue-50'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold">
                  {notification.title}
                </h2>
                <p className="mt-2 text-gray-600">
                  {notification.message}
                </p>
                {notification.ticket_id && (
                  <p className="mt-2 text-sm text-gray-500">
                    Ticket ID: {notification.ticket_id}
                  </p>
                )}
              </div>

              {!notification.is_read && (
                <button
                  onClick={() => markAsRead(notification.id)}
                  className="shrink-0 rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                >
                  Mark as read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
