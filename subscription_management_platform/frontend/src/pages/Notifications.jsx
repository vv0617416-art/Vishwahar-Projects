
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function Notifications() {
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = localStorage.getItem('access_token')

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!token) {
        navigate('/login')
        return
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        }

        // Get logged-in user details
        const userResponse = await api.get('/auth/me', {
          headers,
        })

        const user = userResponse.data

        let response

        // Fetch notifications based on user role
        if (user.role === 'Admin') {
          response = await api.get('/notifications/admin', {
            headers,
          })
        } else {
          response = await api.get(
            `/notifications/${user.id}`,
            { headers }
          )
        }

        setNotifications(response.data)

      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load notifications.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()
  }, [navigate, token])

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await api.patch(
        `/notifications/${notificationId}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notificationId
            ? { ...item, is_read: true }
            : item
        )
      )

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to mark notification as read.'
      )
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Notifications
          </h1>

          <p className="mt-1 text-gray-500">
            View your latest updates and notifications.
          </p>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
        >
          Dashboard
        </button>
      </div>

      {loading && (
        <p className="text-gray-600">
          Loading notifications...
        </p>
      )}

      {error && (
        <p className="mb-4 text-red-600">
          {error}
        </p>
      )}

      {!loading && notifications.length === 0 && (
        <div className="rounded-xl bg-white p-8 text-center shadow">
          <h2 className="text-lg font-semibold text-gray-700">
            No notifications found
          </h2>

          <p className="mt-2 text-gray-500">
            You don't have any notifications yet.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {notifications.map((item) => (
          <div
            key={item.id}
            className="rounded-xl bg-white p-5 shadow"
          >
            <div className="flex items-start justify-between gap-4">

              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-gray-800">
                    {item.title}
                  </h2>

                  {!item.is_read && (
                    <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">
                      New
                    </span>
                  )}
                </div>

                <p className="mt-2 text-gray-600">
                  {item.message}
                </p>

                <p className="mt-2 text-sm text-gray-400">
                  {item.notification_type}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </div>

              {!item.is_read ? (
                <button
                  onClick={() => markAsRead(item.id)}
                  className="whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                >
                  Mark as read
                </button>
              ) : (
                <span className="whitespace-nowrap text-sm text-green-600">
                  Read
                </span>
              )}

            </div>
          </div>
        ))}
      </div>

    </div>
  )
}

export default Notifications
