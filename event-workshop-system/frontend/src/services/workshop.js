import api from "./api";

// Get all workshops
export const getWorkshops = async (params = {}) => {
  const response = await api.get("/workshops", {
    params,
  });

  return response.data;
};

// Get single workshop by ID
export const getWorkshopById = async (workshopId) => {
  const response = await api.get(`/workshops/${workshopId}`);

  return response.data;
};

// Create workshop - Admin
export const createWorkshop = async (workshopData) => {
  const response = await api.post("/workshops", workshopData);

  return response.data;
};

// Update workshop - Admin
export const updateWorkshop = async (workshopId, workshopData) => {
  const response = await api.put(
    `/workshops/${workshopId}`,
    workshopData
  );

  return response.data;
};

// Delete workshop - Admin
export const deleteWorkshop = async (workshopId) => {
  const response = await api.delete(
    `/workshops/${workshopId}`
  );

  return response.data;
};