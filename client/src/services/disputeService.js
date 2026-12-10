import { apiRequest } from "./apiClient";

function extractList(data) {
  if (Array.isArray(data)) return data;

  return (
    data?.disputes ??
    data?.data?.disputes ??
    []
  );
}

const disputeService = {
  getAll: async () => {
    const data = await apiRequest("/disputes");
    return extractList(data);
  },

  getMyDisputes: async () => {
    const data = await apiRequest("/disputes/my");
    return extractList(data);
  },

  getById: async (id) => {
    const data = await apiRequest(`/disputes/${id}`);
    return data?.dispute ?? data?.data?.dispute ?? data;
  },

  create: async (input) => {
    let formData;

    if (input instanceof FormData) {
      formData = input;
    } else {
      formData = new FormData();

      formData.append("route_id", input.route_id);
      formData.append("description", input.description);

      if (input.photo) {
        formData.append("photo", input.photo);
      }
    }

    return apiRequest("/disputes", {
      method: "POST",
      body: formData,
    });
  },

  updateStatus: async (id, status) => {
    return apiRequest(`/disputes/${id}/status`, {
      method: "PATCH",
      body: { status },
    });
  },

  delete: async (id) => {
    return apiRequest(`/disputes/${id}`, {
      method: "DELETE",
    });
  },
};

export default disputeService;
