
// Handles requests to endpoints that do not exist
export const notFound = (req, res, next) => {
  const error = new Error(
    `Route not found: ${req.method} ${req.originalUrl}`
  );

  error.statusCode = 404;

  next(error);
};

// Centralized application error handler
export const errorHandler = (error, req, res, next) => {
  console.error("API Error:", {
    message: error.message,
    method: req.method,
    url: req.originalUrl,
    ...(process.env.NODE_ENV === "development"
      ? { stack: error.stack }
      : {}),
  });

  const statusCode = error.statusCode || error.status || 500;

  const safeStatusCode =
    Number.isInteger(statusCode) && statusCode >= 400 && statusCode <= 599
      ? statusCode
      : 500;

  res.status(safeStatusCode).json({
    success: false,
    message:
      safeStatusCode >= 500 && process.env.NODE_ENV === "production"
        ? "Internal server error."
        : error.message || "Something went wrong.",
  });
};
