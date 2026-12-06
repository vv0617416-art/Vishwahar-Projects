
import { useEffect, useState } from "react";
import { RefreshCw, Bell } from "lucide-react";

import {
  getAllNotifications,
  getNotificationSummary,
} from "../../api/notificationApi";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getAllNotifications(),
        getNotificationSummary(),
      ]);

      const [notificationResult, summaryResult] = results;

      if (notificationResult.status === "fulfilled") {
        const response = notificationResult.value;

        setNotifications(
          Array.isArray(response)
            ? response
            : response.notifications || []
        );
      } else {
        setError("Unable to load notifications.");
      }

      if (summaryResult.status === "fulfilled") {
        setSummary(summaryResult.value);
      }
    } catch (err) {
      setError("Unable to load notification details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Manage Notifications
          </h1>

          <p className="mt-2 text-secondary">
            Monitor all platform notifications and email status.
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

      {/* Summary Card */}
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="rounded-lg bg-pink-100 p-3 text-pink-600">
          <Bell size={25} />
        </div>

        <div>
          <p className="text-sm text-secondary">
            Total Notifications
          </p>

          <h2 className="text-2xl font-bold text-dark">
            {summary.total_notifications ??
              summary.total ??
              notifications.length}
          </h2>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Notifications Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-bold text-dark">
            All Notifications
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center text-secondary">
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <p className="p-8 text-center text-secondary">
            No notifications found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-secondary">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">User ID</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Message</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Created Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {notifications.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      {item.id}
                    </td>

                    <td className="px-6 py-4">
                      {item.user_id ?? "-"}
                    </td>

                    <td className="px-6 py-4">
                      {item.notification_type ||
                        item.type ||
                        "-"}
                    </td>

                    <td className="max-w-xs px-6 py-4">
                      <p className="truncate text-dark">
                        {item.message || "-"}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "Sent"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {item.status || "Unknown"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-secondary">
                      {item.created_at
                        ? new Date(
                            item.created_at
                          ).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
