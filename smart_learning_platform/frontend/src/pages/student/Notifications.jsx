
import { useEffect, useState } from "react";
import {
  Bell,
  RefreshCw,
  Mail,
  Inbox,
} from "lucide-react";

import { getMyNotifications } from "../../api/notificationApi";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getMyNotifications();

      const notificationList = Array.isArray(response)
        ? response
        : response.notifications || [];

      setNotifications(notificationList);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const getStatusStyle = (status) => {
    const normalizedStatus = (status || "").toLowerCase();

    if (normalizedStatus === "sent" || normalizedStatus === "delivered") {
      return "bg-green-100 text-green-700";
    }

    if (normalizedStatus === "failed") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            My Notifications
          </h1>

          <p className="mt-2 text-secondary">
            View your latest updates and notifications.
          </p>
        </div>

        <button
          onClick={loadNotifications}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="rounded-lg bg-indigo-100 p-3 text-primary">
          <Bell size={25} />
        </div>

        <div>
          <p className="text-sm text-secondary">
            Total Notifications
          </p>

          <h2 className="text-2xl font-bold text-dark">
            {notifications.length}
          </h2>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Notification List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
          <Inbox size={22} className="text-primary" />

          <h2 className="font-bold text-dark">
            Notification History
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center text-secondary">
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <div className="p-10 text-center">
            <Mail
              size={40}
              className="mx-auto mb-3 text-slate-400"
            />

            <h3 className="font-semibold text-dark">
              No Notifications Found
            </h3>

            <p className="mt-2 text-sm text-secondary">
              Your notifications will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((notification, index) => (
              <div
                key={notification.id ?? index}
                className="flex flex-col gap-4 p-6 hover:bg-slate-50 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex gap-4">
                  <div className="rounded-lg bg-indigo-50 p-3 text-primary">
                    <Mail size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-dark">
                      {notification.subject ||
                        notification.title ||
                        notification.notification_type ||
                        "Notification"}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-secondary">
                      {notification.message ||
                        notification.body ||
                        "No message available."}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {notification.created_at
                        ? new Date(
                            notification.created_at
                          ).toLocaleString()
                        : "Date unavailable"}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      notification.status
                    )}`}
                  >
                    {notification.status || "Pending"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
