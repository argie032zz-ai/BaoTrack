import { apiRequest } from "./apiClient";

function extractList(data) {
  if (Array.isArray(data)) return data;

  return (
    data?.terminals ??
    data?.data?.terminals ??
    []
  );
}

const terminalService = {
  getAll: async () => {
    const data = await apiRequest("/terminals");
    return extractList(data);
  },

  getById: async (id) => {
    const data = await apiRequest(`/terminals/${id}`);
    return data?.terminal ?? data?.data?.terminal ?? data;
  },
};

export default terminalService;
