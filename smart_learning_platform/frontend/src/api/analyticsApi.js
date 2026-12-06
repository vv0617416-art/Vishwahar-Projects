
import api from "./axios";

// Generate analytics report
export const generateAnalytics = async () => {
  const response = await api.post(
    "/analyticsservice/analytics/generate"
  );

  return response.data;
};

// Get all analytics reports
export const getAllAnalytics = async () => {
  const response = await api.get(
    "/analyticsservice/analytics/"
  );

  return response.data;
};

// Get analytics report by ID
export const getAnalyticsById = async (reportId) => {
  const response = await api.get(
    `/analyticsservice/analytics/${reportId}`
  );

  return response.data;
};
