import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

// Add JWT Token Automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ==========================
// Results APIs
// ==========================

// Get All Results
export const getResults = () =>
  API.get("/results");

// Get Result By Student
export const getStudentResult = (studentId) =>
  API.get(`/results/student/${studentId}`);

// Publish Result
export const publishResult = (data) =>
  API.post("/results/publish", data);

// Get Single Result (Optional)
export const getResult = (id) =>
  API.get(`/results/${id}`);

// Delete Result (Optional)
export const deleteResult = (id) =>
  API.delete(`/results/${id}`);