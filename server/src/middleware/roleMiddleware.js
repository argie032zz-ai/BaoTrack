const VALID_ROLES = [
  "admin",
  "commuter",
  "dispatcher",
  "toda",
  "driver",
];

export const requireRole = (...allowedRoles) => {
  // Validate role configuration when the route is registered
  const invalidRoles = allowedRoles.filter(
    (role) => !VALID_ROLES.includes(role)
  );

  if (allowedRoles.length === 0 || invalidRoles.length > 0) {
    throw new Error(
      `Invalid role configuration: ${invalidRoles.join(", ") || "No roles provided"}`
    );
  }

  return (req, res, next) => {
    if (!req.session?.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    if (!allowedRoles.includes(req.session.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action.",
      });
    }

    next();
  };
};
