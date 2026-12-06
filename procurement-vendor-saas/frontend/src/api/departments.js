import api from "./axios";

export async function getDepartments(params = {}) {
  const response = await api.get("/departments", { params });
  return response.data;
}

export async function getDepartmentById(departmentId) {
  const response = await api.get(`/departments/${departmentId}`);
  return response.data;
}

export async function createDepartment(payload) {
  const response = await api.post("/departments", payload);
  return response.data;
}

export async function updateDepartment(departmentId, payload) {
  const response = await api.patch(
    `/departments/${departmentId}`,
    payload
  );
  return response.data;
}

export async function deleteDepartment(departmentId) {
  const response = await api.delete(`/departments/${departmentId}`);
  return response.data;
}