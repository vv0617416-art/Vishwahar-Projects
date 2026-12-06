import api from "./api";

export const getDashboardStats = async () => {
  const response = await api.get(
    "/dashboard/stats"
  );

  return response.data;
};

export const getPopularWorkshop = async () => {
  const response = await api.get(
    "/dashboard/popular-workshop"
  );

  return response.data;
};

export const getParticipantsPerWorkshop = async () => {
  const response = await api.get(
    "/dashboard/participants-per-workshop"
  );

  return response.data;
};

export const getAvailableSeats = async () => {
  const response = await api.get(
    "/dashboard/available-seats"
  );

  return response.data;
};

export const getMonthlyRegistrations = async () => {
  const response = await api.get(
    "/dashboard/monthly-registrations"
  );

  return response.data;
};