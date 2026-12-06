import api from "./axios";

export async function getNotifications(params = {}) {
  const response = await api.get("/notifications/", { params });
  return response.data;
}

export async function markNotificationAsRead(notificationId) {
  const response = await api.patch(
    `/notifications/${notificationId}/read`
  );
  return response.data;
}