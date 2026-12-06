import api from "../api/api";

// Payment Report
export const getPaymentReport = async () => {
  return await api.get("/reports/payments", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Lease Report
export const getLeaseReport = async () => {
  return await api.get("/reports/leases", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Maintenance Report
export const getMaintenanceReport = async () => {
  return await api.get("/reports/maintenance", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Property Report
export const getPropertyReport = async () => {
  return await api.get("/reports/properties", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Tenant Report
export const getTenantReport = async () => {
  return await api.get("/reports/tenants", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};