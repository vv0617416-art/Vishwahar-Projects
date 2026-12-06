import api from "../api/api";

// Admin Dashboard
export const getAdminDashboard = async () => {
  return await api.get("/dashboard/admin", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Manager Dashboard
export const getManagerDashboard = async () => {
  return await api.get("/dashboard/manager", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Tenant Dashboard
export const getTenantDashboard = async () => {
  return await api.get("/dashboard/tenant", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Revenue Dashboard
export const getRevenueDashboard = async () => {
  return await api.get("/dashboard/revenue", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Maintenance Dashboard
export const getMaintenanceDashboard = async () => {
  return await api.get("/dashboard/maintenance", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Lease Dashboard
export const getLeaseDashboard = async () => {
  return await api.get("/dashboard/leases", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Owner Dashboard
export const getOwnerDashboard = async () => {
  return await api.get("/dashboard/owner", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};