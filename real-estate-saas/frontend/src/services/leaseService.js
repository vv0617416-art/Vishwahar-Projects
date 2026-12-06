import api from "../api/api";

// Get All Leases (Owner)
export const getLeases = async () => {
  return await api.get("/leases/", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Create Lease
export const createLease = async (data) => {
  return await api.post("/leases/", data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Get My Leases (Tenant)
export const getMyLeases = async () => {
  return await api.get("/leases/my-leases", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Get Lease By ID
export const getLeaseById = async (leaseId) => {
  return await api.get(`/leases/${leaseId}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Renew Lease
export const renewLease = async (leaseId, data) => {
  return await api.put(
    `/leases/${leaseId}/renew`,
    data,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

// Terminate Lease
export const terminateLease = async (leaseId) => {
  return await api.put(
    `/leases/${leaseId}/terminate`,
    {},
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};