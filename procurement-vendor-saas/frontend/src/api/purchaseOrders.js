import api from "./axios";

export async function getPurchaseOrders(params = {}) {
  const response = await api.get("/purchase-orders/", { params });
  return response.data;
}

export async function getPurchaseOrderById(poId) {
  const response = await api.get(`/purchase-orders/${poId}`);
  return response.data;
}

export async function createPurchaseOrder(payload) {
  const response = await api.post("/purchase-orders/", payload);
  return response.data;
}

export async function decidePurchaseOrder(poId, payload) {
  const response = await api.patch(
    `/purchase-orders/${poId}/decision`,
    payload
  );
  return response.data;
}