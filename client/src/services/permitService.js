import { apiRequest } from "./apiClient";

function extractList(data) {
  if (Array.isArray(data)) return data;

  return data?.permits ?? data?.data?.permits ?? [];
}

function extractPermit(data) {
  return data?.permit ?? data?.data?.permit ?? data;
}

const permitService = {
  getAll: async () => {
    const data = await apiRequest("/permits");
    return extractList(data);
  },

  getById: async (id) => {
    const data = await apiRequest(`/permits/${id}`);
    return extractPermit(data);
  },

  create: async (permitData) => {
    const data = await apiRequest("/permits", {
      method: "POST",
      body: permitData,
    });

    return extractPermit(data);
  },

  update: async (id, permitData) => {
    const data = await apiRequest(`/permits/${id}`, {
      method: "PUT",
      body: permitData,
    });

    return extractPermit(data);
  },

  delete: async (id) => {
    return apiRequest(`/permits/${id}`, {
      method: "DELETE",
    });
  },
};

export const getPermits = permitService.getAll;
export const getPermitById = permitService.getById;
export const createPermit = permitService.create;
export const updatePermit = permitService.update;
export const deletePermit = permitService.delete;

export default permitService;