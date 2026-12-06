import api from "../api/api";

// Get All Requests
export const getRequests = async () => {
  return await api.get("/maintenance-requests/", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Create Request
export const createRequest = async (data) => {
  return await api.post("/maintenance-requests/", data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// My Requests
export const getMyRequests = async () => {
  return await api.get("/maintenance-requests/my-requests", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Assign Staff
export const assignStaff = async (requestId, data) => {
  return await api.put(
    `/maintenance-requests/${requestId}/assign`,
    data,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

// Update Status
export const updateRequestStatus = async (
  requestId,
  data
) => {
  return await api.put(
    `/maintenance-requests/${requestId}/status`,
    data,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

// Close Request
export const closeRequest = async (requestId) => {
  return await api.put(
    `/maintenance-requests/${requestId}/close`,
    {},
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};