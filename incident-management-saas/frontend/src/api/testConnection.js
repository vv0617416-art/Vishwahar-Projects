import api from "./client";

export async function testBackendConnection() {
  try {
    const response = await api.get("/");
    console.log("Backend connected:", response.data);
    return response.data;
  } catch (error) {
    console.error(
      "Backend connection failed:",
      error.response?.data || error.message
    );
    throw error;
  }
}