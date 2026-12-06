
import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const uploadDeviceDocument = async (deviceId, file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post(
    `${API_URL}/devices/${deviceId}/documents`,
    formData,
    {
      headers: getAuthHeaders(),
    }
  );

  return response.data;
};

export const deleteDeviceDocument = async (deviceId) => {
  const response = await axios.delete(
    `${API_URL}/devices/${deviceId}/documents`,
    {
      headers: getAuthHeaders(),
    }
  );

  return response.data;
};
