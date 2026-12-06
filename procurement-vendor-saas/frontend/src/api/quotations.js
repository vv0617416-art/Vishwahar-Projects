import api from "./axios";

export async function getQuotations(rfqId, params = {}) {
  const response = await api.get(
    `/rfqs/${rfqId}/quotations`,
    { params }
  );
  return response.data;
}

export async function getMyQuotation(rfqId) {
  const response = await api.get(
    `/rfqs/${rfqId}/quotations/mine`
  );
  return response.data;
}

export async function createQuotation(rfqId, payload) {
  const response = await api.post(
    `/rfqs/${rfqId}/quotations`,
    payload
  );
  return response.data;
}

export async function getQuotationComparison(rfqId) {
  const response = await api.get(
    `/rfqs/${rfqId}/quotations/comparison`
  );
  return response.data;
}

export async function updateQuotation(rfqId, quotationId, payload) {
  const response = await api.patch(
    `/rfqs/${rfqId}/quotations/${quotationId}`,
    payload
  );
  return response.data;
}

export async function evaluateQuotation(quotationId, payload) {
  const response = await api.patch(
    `/quotations/${quotationId}/evaluate`,
    payload
  );
  return response.data;
}

export async function uploadQuotationDocument(rfqId, file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    `/rfqs/${rfqId}/quotations/documents`,
    formData
  );

  return response.data;
}