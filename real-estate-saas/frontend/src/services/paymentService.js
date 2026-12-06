import api from "../api/api";

// Create Payment
export const createPayment = async (data) => {
  return await api.post("/payments/create", data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Confirm Payment
export const confirmPayment = async (data) => {
  return await api.post("/payments/confirm", data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Tenant - My Payments
export const getMyPayments = async () => {
  return await api.get("/payments/my-payments", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Owner - All Payments for Owner Properties
export const getOwnerPayments = async () => {
  return await api.get("/payments/owner-payments", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Property Payments (Optional - Keep if you still use it)
export const getPropertyPayments = async (propertyId) => {
  return await api.get(`/payments/property/${propertyId}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Refund Payment
export const refundPayment = async (data) => {
  return await api.post("/payments/refund", data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};