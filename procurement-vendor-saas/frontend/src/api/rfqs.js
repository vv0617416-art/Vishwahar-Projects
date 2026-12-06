import api from "./axios";

export async function getRFQs(params = {}) {
  const response = await api.get("/rfqs", { params });
  return response.data;
}

export async function getRFQById(rfqId) {
  const response = await api.get(`/rfqs/${rfqId}`);
  return response.data;
}

export async function createRFQ(payload) {
  const response = await api.post("/rfqs", payload);
  return response.data;
}

export async function updateRFQ(rfqId, payload) {
  const response = await api.patch(`/rfqs/${rfqId}`, payload);
  return response.data;
}

export async function publishRFQ(rfqId) {
  const response = await api.patch(`/rfqs/${rfqId}/publish`);
  return response.data;
}

export async function closeRFQ(rfqId) {
  const response = await api.patch(`/rfqs/${rfqId}/close`);
  return response.data;
}

export async function cancelRFQ(rfqId) {
  const response = await api.patch(`/rfqs/${rfqId}/cancel`);
  return response.data;
}

export async function uploadRFQDocument(rfqId, file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    `/rfqs/${rfqId}/documents`,
    formData
  );

  return response.data;
}