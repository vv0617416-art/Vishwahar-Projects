
import api from "./axios";

export async function getDashboardAnalytics() {
  const response = await api.get("/dashboard/analytics");
  return response.data;
}
