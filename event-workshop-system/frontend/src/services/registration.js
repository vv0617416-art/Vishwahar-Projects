import api from "./api";

// Get all registrations
export const getRegistrations = async (page = 1, limit = 10) => {
  const response = await api.get("/registrations", {
    params: {
      page,
      limit,
    },
  });

  return response.data;
};


// Get registration by ID
export const getRegistrationById = async (registrationId) => {
  const response = await api.get(
    `/registrations/${registrationId}`
  );

  return response.data;
};


// Create registration
export const createRegistration = async (workshopId) => {
  const response = await api.post(
    `/registrations/${workshopId}`
  );

  return response.data;
};


// Cancel registration
export const cancelRegistration = async (registrationId) => {
  const response = await api.delete(
    `/registrations/${registrationId}`
  );

  return response.data;
};