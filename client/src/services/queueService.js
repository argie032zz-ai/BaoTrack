import { apiRequest } from "./apiClient";

const extractQueueLog = (data) =>
  data?.queueLog ??
  data?.queue ??
  data?.data?.queueLog ??
  data?.data?.queue ??
  null;

const extractQueueLogs = (data) => {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.queueLogs)) return data.queueLogs;
  if (Array.isArray(data?.queues)) return data.queues;
  if (Array.isArray(data?.data?.queueLogs)) {
    return data.data.queueLogs;
  }
  if (Array.isArray(data?.data?.queues)) {
    return data.data.queues;
  }

  return [];
};

const queueService = {
  // GET /api/queues
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();

    if (filters.route_id) {
      params.set("route_id", filters.route_id);
    }

    if (filters.terminal_id) {
      params.set("terminal_id", filters.terminal_id);
    }

    const query = params.toString();
    const endpoint = query ? `/queues?${query}` : "/queues";

    const data = await apiRequest(endpoint);

    return extractQueueLogs(data);
  },

  // GET /api/queues/:id
  getById: async (id) => {
    if (!id) {
      throw new Error("A queue record ID is required.");
    }

    const data = await apiRequest(`/queues/${id}`);

    return extractQueueLog(data);
  },

  // POST /api/queues
  create: async (queueData) => {
    const data = await apiRequest("/queues", {
      method: "POST",
      body: queueData,
    });

    return extractQueueLog(data);
  },

  // PUT /api/queues/:id
  update: async (id, queueData) => {
    if (!id) {
      throw new Error("A queue record ID is required.");
    }

    const data = await apiRequest(`/queues/${id}`, {
      method: "PUT",
      body: queueData,
    });

    return extractQueueLog(data);
  },

  // DELETE /api/queues/:id
  delete: async (id) => {
    if (!id) {
      throw new Error("A queue record ID is required.");
    }

    return apiRequest(`/queues/${id}`, {
      method: "DELETE",
    });
  },
};

export const getQueueLogs = queueService.getAll;
export const getQueueLogById = queueService.getById;
export const createQueueLog = queueService.create;
export const updateQueueLog = queueService.update;
export const deleteQueueLog = queueService.delete;

export default queueService;