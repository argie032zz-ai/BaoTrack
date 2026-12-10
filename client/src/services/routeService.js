import { apiRequest } from "./apiClient";

function extractList(data) {
  if (Array.isArray(data)) return data;

  return data?.routes ?? data?.data?.routes ?? [];
}

function extractRoute(data) {
  return data?.route ?? data?.data?.route ?? data;
}

const routeService = {
  getAll: async () => {
    const data = await apiRequest("/routes");
    return extractList(data);
  },

  getById: async (id) => {
    const data = await apiRequest(`/routes/${id}`);
    return extractRoute(data);
  },

  create: async (routeData) => {
    const data = await apiRequest("/routes", {
      method: "POST",
      body: routeData,
    });

    return extractRoute(data);
  },

  update: async (id, routeData) => {
    const data = await apiRequest(`/routes/${id}`, {
      method: "PUT",
      body: routeData,
    });

    return extractRoute(data);
  },

  delete: async (id) => {
    return apiRequest(`/routes/${id}`, {
      method: "DELETE",
    });
  },
};

export const getRoutes = routeService.getAll;
export const getRouteById = routeService.getById;
export const createRoute = routeService.create;
export const updateRoute = routeService.update;
export const deleteRoute = routeService.delete;

export default routeService;
