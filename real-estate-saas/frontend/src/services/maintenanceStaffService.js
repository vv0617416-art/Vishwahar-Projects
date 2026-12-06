import api from "../api/api";

// Get All Staff
export const getStaff = async () => {
  return await api.get("/maintenance-staff/", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Create Staff
export const createStaff = async (data) => {
  return await api.post("/maintenance-staff/", data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Get Staff By ID
export const getStaffById = async (id) => {
  return await api.get(`/maintenance-staff/${id}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Update Staff
export const updateStaff = async (id, data) => {
  return await api.put(`/maintenance-staff/${id}`, data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Delete Staff
export const deleteStaff = async (id) => {
  return await api.delete(`/maintenance-staff/${id}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};