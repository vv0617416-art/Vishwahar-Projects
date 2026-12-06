
import api from "./axios";

export const getActivities = async (customerId) => {
  const response = await api.get("/activities/", {
    params: { customer_id: customerId },
  });

  return response.data;
};

export const createActivity = async (activityData) => {
  const response = await api.post("/activities/", activityData);
  return response.data;
};

export const updateActivity = async (activityId, activityData) => {
  const response = await api.put(
    `/activities/${activityId}`,
    activityData
  );

  return response.data;
};

export const deleteActivity = async (activityId) => {
  const response = await api.delete(`/activities/${activityId}`);
  return response.data;
};
