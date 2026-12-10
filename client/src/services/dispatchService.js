import { apiRequest } from "./apiClient";

function extractList(data) {
  if (Array.isArray(data)) return data;

  return (
    data?.dispatches ??
    data?.data?.dispatches ??
    []
  );
}

const dispatchService = {
  getAll: async (params = {}) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.set(key, value);
      }
    });

    const queryString = query.toString();
    const endpoint = queryString
      ? `/dispatches?${queryString}`
      : "/dispatches";

    const data = await apiRequest(endpoint);
    return extractList(data);
  },

  getById: async (id) => {
    const data = await apiRequest(`/dispatches/${id}`);
    return data?.dispatch ?? data?.data?.dispatch ?? data;
  },

  create: async (input) => {
    return apiRequest("/dispatches", {
      method: "POST",
      body: input,
    });
  },

  updateStatus: async (id, status) => {
    return apiRequest(`/dispatches/${id}/status`, {
      method: "PATCH",
      body: { status },
    });
  },
};

export default dispatchService;
