import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  RefreshCw,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  MailOpen,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async (targetPage = 1) => {
    setLoading(true);

    try {
      const response = await api.get("/notifications/", {
        params: {
          page: targetPage,
          page_size: 10,
          unread_only: unreadOnly,
        },
      });

      const result = response.data;
      const items = Array.isArray(result)
        ? result
        : result.items ?? result.notifications ?? [];

      setNotifications(items);
      setTotal(result.total ?? items.length);
      setTotalPages(Math.max(1, result.total_pages ?? 1));
      setPage(result.page ?? targetPage);

      // Fetch unread notifications count using the backend filter.
      const unreadResponse = await api.get("/notifications/", {
        params: {
          page: 1,
          page_size: 1,
          unread_only: true,
        },
      });

      const unreadData = unreadResponse.data;
      const unreadItems = Array.isArray(unreadData)
        ? unreadData
        : unreadData.items ?? unreadData.notifications ?? [];

      setUnreadCount(
        unreadData.total ?? unreadItems.length
      );
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => {
    loadNotifications(1);
  }, [loadNotifications]);

  const markAsRead = async (notification) => {
    if (notification.is_read || notification.read_at) return;

    setUpdatingId(notification.id);

    try {
      await api.patch(`/notifications/${notification.id}/read`);

      toast.success("Notification marked as read.");
      await loadNotifications(page);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to update notification."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const isRead = (notification) =>
    Boolean(notification.is_read || notification.read_at);

  const formatDate = (value) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Date unavailable"
      : date.toLocaleString("en-IN");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-700">
            <Bell size={20} />
            <span className="text-sm font-semibold uppercase tracking-wide">
              Updates
            </span>
          </div>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Notifications
          </h1>

          <p className="mt-2 text-slate-500">
            Stay updated with your CRM notifications.
          </p>
        </div>

        <button
          onClick={() => loadNotifications(page)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Bell size={17} />
            Total notifications
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <MailOpen size={17} />
            Unread notifications
          </div>
          <p className="mt-2 text-2xl font-bold text-cyan-700">
            {unreadCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Current page</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {page} / {totalPages}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="font-bold text-slate-900">
              Your notifications
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {notifications.length} notification(s) on this page
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(event) => setUnreadOnly(event.target.checked)}
              className="h-4 w-4 accent-cyan-600"
            />
            Unread only
          </label>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Bell size={26} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No notifications found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              New notifications will appear here when available.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((notification) => {
              const read = isRead(notification);

              return (
                <article
                  key={notification.id}
                  className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between ${
                    read ? "bg-white" : "bg-cyan-50/50"
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="mt-1 rounded-full bg-cyan-100 p-2 text-cyan-700">
                      <Bell size={18} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {notification.title || "Notification"}
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {notification.message || "No additional details."}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {formatDate(notification.created_at)}
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                          read
                            ? "bg-slate-100 text-slate-600"
                            : "bg-cyan-100 text-cyan-800"
                        }`}
                      >
                        {read ? "Read" : "Unread"}
                      </span>

                      {notification.notification_type && (
                        <span className="ml-2 mt-2 inline-block rounded-full bg-violet-100 px-2.5 py-1 text-xs font-medium text-violet-700">
                          {notification.notification_type}
                        </span>
                      )}
                    </div>
                  </div>

                  {!read && (
                    <button
                      onClick={() => markAsRead(notification)}
                      disabled={updatingId === notification.id}
                      className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <CheckCheck size={16} />
                      {updatingId === notification.id
                        ? "Updating..."
                        : "Mark as read"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => loadNotifications(page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => loadNotifications(page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
