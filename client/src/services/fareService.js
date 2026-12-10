import { apiRequest } from "./apiClient";

function extractList(data) {
  if (Array.isArray(data)) return data;

  return data?.fares ?? data?.data?.fares ?? [];
}

function extractFare(data) {
  return data?.fare ?? data?.data?.fare ?? data;
}

const fareService = {
  getAll: async () => {
    const data = await apiRequest("/fares");
    return extractList(data);
  },

  getById: async (id) => {
    const data = await apiRequest(`/fares/${id}`);
    return extractFare(data);
  },

  create: async (fareData) => {
    const data = await apiRequest("/fares", {
      method: "POST",
      body: fareData,
    });

    return extractFare(data);
  },

  update: async (id, fareData) => {
    const data = await apiRequest(`/fares/${id}`, {
      method: "PUT",
      body: fareData,
    });

    return extractFare(data);
  },

  delete: async (id) => {
    return apiRequest(`/fares/${id}`, {
      method: "DELETE",
    });
  },
};

export const getFares = fareService.getAll;
export const getFareById = fareService.getById;
export const createFare = fareService.create;
export const updateFare = fareService.update;
export const deleteFare = fareService.delete;

export default fareService;
