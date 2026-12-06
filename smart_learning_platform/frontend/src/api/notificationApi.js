
import api from "./axios";

// Get notification summary
export const getNotificationSummary = async () => {
  const response = await api.get(
    "/notificationservice/notifications/summary"
  );

  return response.data;
};

// Get all notifications (Admin)
export const getAllNotifications = async () => {
  const response = await api.get(
    "/notificationservice/notifications/"
  );

  return response.data;
};

// Get logged-in user's notifications
export const getMyNotifications = async () => {
  const response = await api.get(
    "/notificationservice/notifications/my"
  );

  return response.data;
};
