import { apiRequest } from "./apiClient";

function extractList(data) {
  if (Array.isArray(data)) return data;

  return (
    data?.vehicles ??
    data?.data?.vehicles ??
    []
  );
}

const vehicleService = {
  getAll: async () => {
    const data = await apiRequest("/vehicles");
    return extractList(data);
  },

  getById: async (id) => {
    const data = await apiRequest(`/vehicles/${id}`);
    return data?.vehicle ?? data?.data?.vehicle ?? data;
  },

  create: async (input) => {
    return apiRequest("/vehicles", {
      method: "POST",
      body: input,
    });
  },

  update: async (id, input) => {
    return apiRequest(`/vehicles/${id}`, {
      method: "PUT",
      body: input,
    });
  },

  delete: async (id) => {
    return apiRequest(`/vehicles/${id}`, {
      method: "DELETE",
    });
  },
};

export default vehicleService;
