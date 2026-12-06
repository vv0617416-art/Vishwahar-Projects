
import { useEffect, useState } from 'react'
import { Bell, RefreshCw } from 'lucide-react'
import api from '../api/axios'

function AdminNotifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(
        '/notificationservice/notifications/'
      )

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

  useEffect(() => {
    fetchNotifications()
  }, [])

  const getStatusStyle = (status) => {
    const styles = {
      Pending: 'bg-yellow-100 text-yellow-700',
      Sent: 'bg-green-100 text-green-700',
      Failed: 'bg-red-100 text-red-700',
    }

    return styles[status] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Notifications
          </h1>

          <p className="mt-2 text-slate-500">
            View all platform notifications.
          </p>
        </div>

        <button
          onClick={fetchNotifications}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border bg-white shadow-sm">

        <div className="flex items-center gap-3 border-b p-5">
          <Bell size={25} className="text-blue-600" />

          <div>
            <h2 className="font-bold text-slate-800">
              Notification List
            </h2>

            <p className="text-sm text-slate-500">
              Total notifications: {notifications.length}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500">
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <p className="p-6 text-slate-500">
            No notifications found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">User ID</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Message</th>
                  <th className="p-4">Recipient Email</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created At</th>
                </tr>
              </thead>

              <tbody>
                {notifications.map((notification) => (
                  <tr
                    key={notification.id}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="p-4 font-medium">
                      {notification.id}
                    </td>

                    <td className="p-4">
                      {notification.user_id}
                    </td>

                    <td className="p-4">
                      {notification.notification_type}
                    </td>

                    <td className="p-4">
                      {notification.title}
                    </td>

                    <td className="max-w-64 p-4">
                      {notification.message}
                    </td>

                    <td className="p-4">
                      {notification.recipient_email || '-'}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(notification.status)}`}
                      >
                        {notification.status}
                      </span>
                    </td>

                    <td className="p-4">
                      {notification.created_at}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>
    </div>
  )
}

export default AdminNotifications
