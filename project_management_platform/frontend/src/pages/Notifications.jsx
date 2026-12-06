
import { useEffect, useState } from "react";
import {
  Bell,
  RefreshCw,
  CheckCircle,
  PlusCircle,
} from "lucide-react";

import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const canCreateNotification =
    user.role === "Admin" ||
    user.role === "Project Manager";

  const [formData, setFormData] = useState({
    recipient_id: 1,
    title: "",
    message: "",
    notification_type: "General",
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/notificationservice/notifications/"
      );

      setNotifications(response.data);
    } catch (err) {
      setError(
        typeof err.response?.data?.detail === "string"
          ? err.response.data.detail
          : "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();

    if (!canCreateNotification) {
      setError("You do not have permission to create notifications.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      await API.post(
        "/notificationservice/notifications/",
        {
          ...formData,
          recipient_id: Number(formData.recipient_id),
        }
      );

      setMessage("Notification created successfully!");

      setFormData({
        recipient_id: 1,
        title: "",
        message: "",
        notification_type: "General",
      });

      await fetchNotifications();
    } catch (err) {
      setError(
        typeof err.response?.data?.detail === "string"
          ? err.response.data.detail
          : "Unable to create notification."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      setError("");
      setMessage("");

      await API.patch(
        `/notificationservice/notifications/${notificationId}/read`
      );

      setMessage("Notification marked as read!");

      await fetchNotifications();
    } catch (err) {
      setError(
        typeof err.response?.data?.detail === "string"
          ? err.response.data.detail
          : "Unable to update notification."
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Notifications
            </h1>

            <p className="text-slate-500 mt-1">
              Manage and view your notifications.
            </p>
          </div>

          <button
            onClick={fetchNotifications}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-50 text-green-700 p-3 rounded-lg">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Notification List */}
          <div
            className={`${
              canCreateNotification ? "lg:col-span-2" : "lg:col-span-3"
            } bg-white rounded-xl shadow-sm border border-slate-200 p-6`}
          >

            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Bell className="text-blue-600" size={22} />

                <h2 className="text-lg font-semibold text-slate-800">
                  All Notifications
                </h2>
              </div>

              <span className="text-blue-600 font-semibold">
                {notifications.length} Total
              </span>
            </div>

            {loading ? (
              <p className="text-center text-slate-500 py-8">
                Loading notifications...
              </p>
            ) : notifications.length === 0 ? (
              <p className="text-center text-slate-500 py-8">
                No notifications found.
              </p>
            ) : (
              <div className="space-y-4">

                {notifications.map((notification) => {
                  const isRead =
                    notification.status?.toLowerCase() === "read" ||
                    notification.is_read === true ||
                    Boolean(notification.read_at);

                  return (
                    <div
                      key={notification.id}
                      className="border border-slate-200 rounded-lg p-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-3">

                        <div className="flex gap-3">
                          <div className="bg-blue-50 text-blue-600 p-3 rounded-full h-fit">
                            <Bell size={20} />
                          </div>

                          <div>
                            <h3 className="font-semibold text-slate-800">
                              {notification.title}
                            </h3>

                            <p className="text-sm text-slate-600 mt-1">
                              {notification.message}
                            </p>

                            <p className="text-xs text-slate-500 mt-2">
                              Recipient: User {notification.recipient_id}
                            </p>

                            <p className="text-xs text-slate-500 mt-1">
                              Type: {notification.notification_type}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-start sm:items-end gap-2">

                          <span
                            className={`px-3 py-1 rounded-full text-xs ${
                              isRead
                                ? "bg-green-50 text-green-700"
                                : "bg-yellow-50 text-yellow-700"
                            }`}
                          >
                            {isRead ? "Read" : "Unread"}
                          </span>

                          <span className="text-xs text-slate-500">
                            Email: {notification.email_status}
                          </span>

                          {!isRead && (
                            <button
                              onClick={() =>
                                handleMarkAsRead(notification.id)
                              }
                              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                            >
                              <CheckCircle size={15} />
                              Mark as Read
                            </button>
                          )}

                        </div>
                      </div>

                      <p className="text-xs text-slate-400 mt-3">
                        {notification.created_at
                          ? new Date(
                              notification.created_at
                            ).toLocaleString()
                          : ""}
                      </p>
                    </div>
                  );
                })}

              </div>
            )}
          </div>

          {/* Create Notification - Admin and Project Manager only */}
          {canCreateNotification && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-fit">

              <div className="flex items-center gap-2 mb-5">
                <PlusCircle className="text-blue-600" size={22} />

                <h2 className="text-lg font-semibold text-slate-800">
                  Create Notification
                </h2>
              </div>

              <form
                onSubmit={handleCreateNotification}
                className="space-y-4"
              >

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Recipient User ID
                  </label>

                  <input
                    type="number"
                    name="recipient_id"
                    min="1"
                    value={formData.recipient_id}
                    onChange={handleChange}
                    required
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Notification Title
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter notification title"
                    required
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Message
                  </label>

                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Enter notification message"
                    required
                    rows="4"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Notification Type
                  </label>

                  <select
                    name="notification_type"
                    value={formData.notification_type}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="General">General</option>
                    <option value="Task">Task</option>
                    <option value="Project">Project</option>
                    <option value="Reminder">Reminder</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting
                    ? "Creating..."
                    : "Create Notification"}
                </button>

              </form>
            </div>
          )}

        </div>
      </div>
    </DashboardLayout>
  );
}

export default Notifications;
