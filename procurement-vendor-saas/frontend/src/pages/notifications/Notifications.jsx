import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  CircleCheck,
} from "lucide-react";
import api from "../../api/axios";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  async function loadNotifications() {
    try {
      setLoading(true);

      const response = await api.get("/notifications/");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.items || [];

      setNotifications(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markAsRead(notificationId) {
    try {
      setProcessingId(notificationId);

      await api.patch(`/notifications/${notificationId}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      );

      toast.success("Notification marked as read.");
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to mark notification as read."
      );
    } finally {
      setProcessingId(null);
    }
  }

  const isRead = (notification) =>
    notification.is_read === true ||
    notification.read === true ||
    notification.status === "read";

  const unreadCount = notifications.filter(
    (notification) => !isRead(notification)
  ).length;

  function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "Date unavailable"
      : date.toLocaleString();
  }

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-slate-500">
        <RefreshCw size={20} className="mr-2 animate-spin" />
        Loading notifications...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View your updates and notification history.
          </p>
        </div>

        <button
          type="button"
          onClick={loadNotifications}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
              <Bell size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Total Notifications
              </p>
              <p className="text-2xl font-bold text-slate-900">
                {notifications.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-3 text-amber-700">
              <CheckCheck size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Unread Notifications
              </p>
              <p className="text-2xl font-bold text-slate-900">
                {unreadCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800">
            Recent Notifications
          </h2>
        </div>

        {notifications.length === 0 ? (
          <div className="p-10 text-center">
            <Bell
              size={34}
              className="mx-auto text-slate-400"
            />
            <p className="mt-3 font-semibold text-slate-700">
              No notifications yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              New notifications will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((notification) => {
              const read = isRead(notification);

              return (
                <div
                  key={notification.id}
                  className={`flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start sm:justify-between ${
                    read ? "" : "bg-blue-50/40"
                  }`}
                >
                  <div className="flex gap-3">
                    <div
                      className={`mt-1 rounded-full p-2 ${
                        read
                          ? "bg-slate-100 text-slate-500"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {read ? (
                        <CircleCheck size={18} />
                      ) : (
                        <Bell size={18} />
                      )}
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {notification.title ||
                          notification.subject ||
                          notification.event_type ||
                          "Notification"}
                      </h3>

                      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                        {notification.message ||
                          notification.body ||
                          notification.content ||
                          "No additional details."}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {formatDate(
                          notification.created_at ||
                            notification.created_on
                        )}
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                          read
                            ? "bg-slate-100 text-slate-600"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {read ? "Read" : "Unread"}
                      </span>
                    </div>
                  </div>

                  {!read && (
                    <button
                      type="button"
                      disabled={processingId === notification.id}
                      onClick={() => markAsRead(notification.id)}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                    >
                      {processingId === notification.id ? (
                        <RefreshCw
                          size={15}
                          className="animate-spin"
                        />
                      ) : (
                        <CheckCheck size={15} />
                      )}
                      Mark as Read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}