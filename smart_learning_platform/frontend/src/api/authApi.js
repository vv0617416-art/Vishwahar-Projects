
import api from "./axios";

// Register new user
export const registerUser = async (userData) => {
  const response = await api.post(
    "/authservice/auth/register",
    userData
  );

  return response.data;
};

// Login user
export const loginUser = async (credentials) => {
  const response = await api.post(
    "/authservice/auth/login",
    credentials
  );

  return response.data;
};

// Get logged-in user profile
export const getUserProfile = async () => {
  const response = await api.get(
    "/authservice/auth/me"
  );

  return response.data;
};

// Update user profile
export const updateUserProfile = async (profileData) => {
  const response = await api.put(
    "/authservice/auth/profile",
    profileData
  );

  return response.data;
};

// Get user summary (Admin)
export const getUserSummary = async () => {
  const response = await api.get(
    "/authservice/auth/users/summary"
  );

  return response.data;
};

// Get all users (Admin)
export const getAllUsers = async () => {
  const response = await api.get(
    "/authservice/auth/users/"
  );

  return response.data;
};
