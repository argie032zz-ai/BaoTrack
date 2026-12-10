const API_URL = (
  import.meta.env.VITE_API_URL || "/api"
).replace(/\/+$/, "");

export const apiRequest = async (endpoint, options = {}) => {
  const {
    headers = {},
    body,
    ...restOptions
  } = options;

  const isFormData = body instanceof FormData;

  const requestHeaders = {
    ...headers,
  };

  // Set JSON headers only when the request has a JSON body.
  // FormData must set its own multipart boundary.
  if (body !== undefined && !isFormData) {
    requestHeaders["Content-Type"] =
      requestHeaders["Content-Type"] || "application/json";
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...restOptions,
    credentials: "include",
    headers: requestHeaders,

    body:
      body !== undefined && !isFormData && typeof body !== "string"
        ? JSON.stringify(body)
        : body,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || `Request failed with status ${response.status}`
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
};

export default apiRequest;
