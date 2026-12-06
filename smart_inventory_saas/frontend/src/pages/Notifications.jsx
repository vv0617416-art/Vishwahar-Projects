
import { useEffect, useState } from 'react'
import {
  Bell,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Package,
} from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [markingId, setMarkingId] = useState(null)

  async function loadNotifications() {
    setLoading(true)

    try {
      const response = await api.get('/notifications')
      const data = response.data

      setNotifications(
        Array.isArray(data) ? data : data?.items ?? [],
      )
    } catch (error) {
      console.error('Notifications API error:', error)
      toast.error(
        error.response?.data?.detail || 'Unable to load notifications',
      )
    } finally {
      setLoading(false)
    }
  }

  async function markAsRead(notification) {
    const id = notification.id ?? notification.notification_id

    if (!id) {
      toast.error('Notification ID is missing')
      return
    }

    setMarkingId(id)

    try {
      await api.patch(`/notifications/${id}/read`)

      setNotifications((current) =>
        current.map((item) =>
          (item.id ?? item.notification_id) === id
            ? { ...item, is_read: true, read: true }
            : item,
        ),
      )

      toast.success('Notification marked as read')
    } catch (error) {
      console.error('Mark as read error:', error)
      toast.error(
        error.response?.data?.detail || 'Unable to update notification',
      )
    } finally {
      setMarkingId(null)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  function isRead(notification) {
    return Boolean(
      notification.is_read ??
      notification.read ??
      notification.status === 'read',
    )
  }

  return (
    <main className="mx-auto max-w-7xl">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <Bell size={25} />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">
              Notifications
            </h1>
          </div>
          <p className="mt-2 text-slate-500">
            Review inventory updates and system notifications.
          </p>
        </div>

        <button
          onClick={loadNotifications}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <section className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Notifications</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {loading ? '...' : notifications.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Unread Notifications</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">
            {loading
              ? '...'
              : notifications.filter((item) => !isRead(item)).length}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Recent Notifications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Notifications retrieved from the backend.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {notifications.map((notification, index) => {
            const id = notification.id ?? notification.notification_id
            const read = isRead(notification)

            return (
              <article
                key={id ?? index}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`rounded-lg p-3 ${
                      read
                        ? 'bg-slate-100 text-slate-500'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {read ? (
                      <CheckCircle2 size={22} />
                    ) : (
                      <Package size={22} />
                    )}
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {notification.title ??
                        notification.subject ??
                        notification.type ??
                        'Inventory Notification'}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {notification.message ??
                        notification.description ??
                        notification.content ??
                        'Notification details are unavailable.'}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {notification.created_at
                        ? new Date(notification.created_at).toLocaleString()
                        : `Notification #${id ?? index + 1}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:justify-end">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      read
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {read ? 'Read' : 'Unread'}
                  </span>

                  {!read && id != null && (
                    <button
                      onClick={() => markAsRead(notification)}
                      disabled={markingId === id}
                      className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {markingId === id ? 'Saving...' : 'Mark as read'}
                    </button>
                  )}
                </div>
              </article>
            )
          })}

          {!loading && notifications.length === 0 && (
            <div className="p-12 text-center">
              <AlertCircle
                size={30}
                className="mx-auto text-slate-400"
              />
              <p className="mt-3 font-semibold text-slate-700">
                No notifications found
              </p>
            </div>
          )}

          {loading && (
            <p className="p-12 text-center text-slate-500">
              Loading notifications...
            </p>
          )}
        </div>
      </section>
    </main>
  )
}
