
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  Clock,
  CircleCheck,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/client";
import "./Notifications.css";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingId, setMarkingId] = useState(null);
  const [filter, setFilter] = useState("ALL");

  const loadNotifications = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await api.get("/notifications");
      const data = response.data;

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.notifications)
          ? data.notifications
          : Array.isArray(data?.items)
            ? data.items
            : [];

      setNotifications(list);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load notifications."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markAsRead = async (notification) => {
    const id = notification.id ?? notification.notification_id;

    if (id == null || notification.is_read || markingId !== null) return;

    try {
      setMarkingId(id);

      await api.patch(`/notifications/${id}/read`);

      setNotifications((current) =>
        current.map((item) =>
          (item.id ?? item.notification_id) === id
            ? { ...item, is_read: true }
            : item
        )
      );

      toast.success("Notification marked as read.");
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to mark notification as read."
      );
    } finally {
      setMarkingId(null);
    }
  };

  const unreadCount = notifications.filter(
    (item) => item.is_read === false
  ).length;

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "UNREAD") return item.is_read === false;
    if (filter === "READ") return item.is_read === true;
    return true;
  });

  const formatDate = (value) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleString();
  };

  return (
    <main className="notifications-page">
      <header className="notifications-header">
        <div className="notifications-heading">
          <div className="notifications-icon">
            <Bell size={25} />
          </div>

          <div>
            <h1>Notifications</h1>
            <p>Stay updated on your incident activity.</p>
          </div>
        </div>

        <button
          type="button"
          className="notifications-refresh"
          onClick={() => loadNotifications(true)}
          disabled={refreshing || loading}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "notifications-spinner" : ""}
          />
          Refresh
        </button>
      </header>

      <section className="notifications-stats">
        <div className="notification-stat">
          <div className="notification-stat-label">
            Total Notifications
          </div>
          <div className="notification-stat-value total">
            {notifications.length}
          </div>
        </div>

        <div className="notification-stat">
          <div className="notification-stat-label">
            Unread Notifications
          </div>
          <div className="notification-stat-value unread">
            {unreadCount}
          </div>
        </div>

        <div className="notification-stat">
          <div className="notification-stat-label">
            Read Notifications
          </div>
          <div className="notification-stat-value read">
            {notifications.length - unreadCount}
          </div>
        </div>
      </section>

      <section className="notifications-panel">
        <div className="notifications-panel-header">
          <h2>Your Notifications</h2>

          <div className="notifications-filters">
            {[
              { label: "All", value: "ALL" },
              { label: "Unread", value: "UNREAD" },
              { label: "Read", value: "READ" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                className={`notifications-filter ${
                  filter === option.value ? "active" : ""
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="notifications-loading">
            <RefreshCw size={20} className="notifications-spinner" />
            Loading notifications...
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="notifications-empty">
            <div className="notifications-empty-icon">
              <Bell size={27} />
            </div>

            <h3>No notifications found</h3>
            <p>
              {filter === "UNREAD"
                ? "You're all caught up."
                : "Notifications will appear here when available."}
            </p>
          </div>
        ) : (
          <div className="notification-list">
            {filteredNotifications.map((notification, index) => {
              const id =
                notification.id ??
                notification.notification_id ??
                `notification-${index}`;

              const isUnread = notification.is_read === false;

              const title =
                notification.title ??
                notification.subject ??
                notification.type ??
                "Incident Notification";

              const message =
                notification.message ??
                notification.description ??
                notification.content ??
                "You have a new incident update.";

              const incidentId =
                notification.incident_id ??
                notification.incident?.id;

              return (
                <article
                  key={id}
                  className={`notification-item ${
                    isUnread ? "unread" : ""
                  }`}
                >
                  <div className="notification-item-main">
                    <div className="notification-item-icon">
                      {isUnread ? (
                        <Bell size={19} />
                      ) : (
                        <CircleCheck size={19} />
                      )}
                    </div>

                    <div className="notification-item-content">
                      <div className="notification-item-title-row">
                        <h3 className="notification-item-title">
                          {title}
                        </h3>

                        {isUnread && (
                          <span className="notification-unread-badge">
                            Unread
                          </span>
                        )}
                      </div>

                      <p className="notification-message">{message}</p>

                      <div className="notification-date">
                        <Clock size={14} />
                        <span>
                          {formatDate(
                            notification.created_at ??
                              notification.timestamp ??
                              notification.created_on
                          )}
                        </span>
                      </div>

                      {incidentId != null && (
                        <Link
                          to={`/incidents/${incidentId}`}
                          className="notification-incident-link"
                        >
                          View Incident #{incidentId}
                          <ExternalLink size={14} />
                        </Link>
                      )}
                    </div>
                  </div>

                  {isUnread && (
                    <button
                      type="button"
                      className="notification-mark-read"
                      onClick={() => markAsRead(notification)}
                      disabled={markingId !== null}
                    >
                      <CheckCheck size={16} />
                      {markingId === id ? "Saving..." : "Mark as Read"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
