import api from "./axios";

export async function getUsers(params = {}) {
  const response = await api.get("/users", { params });
  return response.data;
}

export async function getUserById(userId) {
  const response = await api.get(`/users/${userId}`);
  return response.data;
}

export async function createUser(payload) {
  const response = await api.post("/users", payload);
  return response.data;
}