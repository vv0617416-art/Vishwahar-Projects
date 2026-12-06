import { useEffect, useState } from 'react'
import api from '../services/api'

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    user_id: '',
    ticket_id: '',
    email: '',
    title: '',
    message: '',
    notification_type: 'ticket_update',
  })

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/notifications/', {
        params: {
          page: 1,
          page_size: 100,
        },
      })

      setNotifications(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load notifications.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await api.post('/notifications/', {
        user_id: Number(form.user_id),
        ticket_id: form.ticket_id ? Number(form.ticket_id) : null,
        email: form.email,
        title: form.title,
        message: form.message,
        notification_type: form.notification_type,
      })

      setForm({
        user_id: '',
        ticket_id: '',
        email: '',
        title: '',
        message: '',
        notification_type: 'ticket_update',
      })

      await fetchNotifications()
      alert('Notification created successfully.')
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to create notification.'
      )
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Notifications
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Create notifications and view your notifications.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Create Notification
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Recipient User ID
              </label>
              <input
                type="number"
                name="user_id"
                min="1"
                value={form.user_id}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="Enter user ID"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Ticket ID (optional)
              </label>
              <input
                type="number"
                name="ticket_id"
                min="1"
                value={form.ticket_id}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="Enter ticket ID"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Recipient Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                placeholder="user@example.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Notification Type
              </label>
              <select
                name="notification_type"
                value={form.notification_type}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              >
                <option value="ticket_update">Ticket Update</option>
                <option value="ticket_assigned">Ticket Assigned</option>
                <option value="ticket_resolved">Ticket Resolved</option>
                <option value="general">General</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Title
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              placeholder="Enter notification title"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Message
            </label>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              required
              rows={4}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              placeholder="Enter notification message"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Create Notification
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-900">
            My Notifications
          </h2>

          <button
            onClick={fetchNotifications}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="p-5 text-sm text-gray-500">
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">
            No notifications found.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((notification) => (
              <div key={notification.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {notification.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {notification.message}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      notification.is_read
                        ? 'bg-gray-100 text-gray-600'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {notification.is_read ? 'Read' : 'Unread'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                  <span>Notification #{notification.id}</span>
                  {notification.ticket_id && (
                    <span>Ticket #{notification.ticket_id}</span>
                  )}
                  <span>{notification.notification_type}</span>
                  {notification.created_at && (
                    <span>
                      {new Date(notification.created_at).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}