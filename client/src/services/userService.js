import { apiRequest } from "./apiClient.js";

const BASE_URL = "/users";

const getUsers = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);
  if (filters.role) params.set("role", filters.role);
  if (filters.status) params.set("status", filters.status);

  const query = params.toString();

  return apiRequest(
    `${BASE_URL}${query ? `?${query}` : ""}`
  );
};

const getUserById = async (id) => {
  return apiRequest(`${BASE_URL}/${id}`);
};

const getMyProfile = async () => {
  return apiRequest(`${BASE_URL}/me`);
};

const updateMyProfile = async (profileData) => {
  return apiRequest(`${BASE_URL}/me`, {
    method: "PUT",
    body: profileData,
  });
};

const createUser = async (userData) => {
  return apiRequest(BASE_URL, {
    method: "POST",
    body: userData,
  });
};

const updateUser = async (id, userData) => {
  return apiRequest(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: userData,
  });
};

const updateUserStatus = async (id, isActive) => {
  return apiRequest(`${BASE_URL}/${id}/status`, {
    method: "PATCH",
    body: { is_active: isActive },
  });
};

const deleteUser = async (id) => {
  return apiRequest(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
};

const userService = {
  getUsers,
  getUserById,
  getMyProfile,
  updateMyProfile,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
};

export default userService;
