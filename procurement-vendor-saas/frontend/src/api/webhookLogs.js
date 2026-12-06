import api from "./axios";

export async function getWebhookLogs(params = {}) {
  const response = await api.get("/webhook-logs/", { params });
  return response.data;
}