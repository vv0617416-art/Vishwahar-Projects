import api from "./axios";

export async function getVendors(params = {}) {
  const response = await api.get("/vendors/", { params });
  return response.data;
}

export async function verifyVendor(vendorId, verificationStatus = "verified") {
  const response = await api.post(`/vendors/${vendorId}/verify`, {
    verification_status: verificationStatus,
  });
  return response.data;
}