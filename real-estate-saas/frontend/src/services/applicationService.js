import api from "../api/api";

// Get All Applications
export const getApplications = async () => {
  return await api.get("/applications/", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Create Rental Application
export const createApplication = async (data) => {
  return await api.post("/applications/", data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Approve Application
export const approveApplication = async (applicationId) => {
  return await api.put(
    `/applications/${applicationId}/approve`,
    {},
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

// Reject Application
export const rejectApplication = async (applicationId) => {
  return await api.put(
    `/applications/${applicationId}/reject`,
    {},
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};