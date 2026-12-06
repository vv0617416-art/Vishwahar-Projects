

import { useEffect, useState } from 'react'
import { Bell, CheckCheck, RefreshCw } from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

export default function CustomerNotifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [readingId, setReadingId] = useState(null)
  const [filter, setFilter] = useState('all')

  const loadNotifications = async () => {
    setLoading(true)

    try {
      const response = await api.get('/notifications/', {
        params: {
          page: 1,
          page_size: 100,
        },
      })

      setNotifications(response.data)
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          'Unable to load notifications.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  const markAsRead = async (notificationId) => {
    setReadingId(notificationId)

    try {
      const response = await api.patch(
        `/notifications/${notificationId}/read`,
      )

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === notificationId
            ? response.data
            : notification,
        ),
      )

      toast.success('Notification marked as read.')
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          'Unable to update notification.',
      )
    } finally {
      setReadingId(null)
    }
  }

  const filteredNotifications = notifications.filter(
    (notification) =>
      filter === 'all' ||
      (filter === 'unread' && !notification.is_read) ||
      (filter === 'read' && notification.is_read),
  )

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read,
  ).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View updates about your support tickets.
          </p>
        </div>

        <button
          onClick={loadNotifications}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
              <Bell size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Total Notifications
              </p>
              <p className="text-2xl font-bold text-slate-800">
                {notifications.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-50 p-3 text-amber-700">
              <CheckCheck size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Unread Notifications
              </p>
              <p className="text-2xl font-bold text-slate-800">
                {unreadCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800">
            Your Notifications
          </h2>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="all">All Notifications</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading notifications...
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="p-12 text-center">
            <Bell
              size={40}
              className="mx-auto mb-3 text-slate-300"
            />
            <h3 className="font-semibold text-slate-700">
              No notifications found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Ticket updates and other notifications will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex gap-3">
                  <div
                    className={`mt-1 rounded-lg p-2 ${
                      notification.is_read
                        ? 'bg-slate-100 text-slate-500'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    <Bell size={20} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-800">
                        {notification.title}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          notification.is_read
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {notification.is_read ? 'Read' : 'Unread'}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {notification.message}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                      {notification.ticket_id && (
                        <span>
                          Ticket #{notification.ticket_id}
                        </span>
                      )}

                      <span>
                        {notification.notification_type}
                      </span>

                      {notification.created_at && (
                        <span>
                          {new Date(
                            notification.created_at,
                          ).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {!notification.is_read && (
                  <button
                    onClick={() => markAsRead(notification.id)}
                    disabled={readingId === notification.id}
                    className="self-start rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-60"
                  >
                    {readingId === notification.id
                      ? 'Updating...'
                      : 'Mark as Read'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
