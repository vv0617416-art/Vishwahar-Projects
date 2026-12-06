
import api from "./axios";

export const getUsers = async () => {
  const response = await api.get("/users/");
  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post("/users/", userData);
  return response.data;
};

export const getUser = async (userId) => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

export const assignUserOrganization = async (userId, data) => {
  const response = await api.patch(
    `/users/${userId}/organization`,
    data
  );
  return response.data;
};

export const updateUserStatus = async (userId, data) => {
  const response = await api.patch(
    `/users/${userId}/status`,
    data
  );
  return response.data;
};
