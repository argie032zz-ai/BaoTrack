import { Router } from "express";

import {
  createRoute,
  getRoutes,
  getRouteById,
  updateRoute,
  deleteRoute,
} from "../controllers/routeController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// GET /api/routes
// Public access to all routes.
router.get("/", getRoutes);

// GET /api/routes/:id
// Public access to a specific route.
router.get("/:id", getRouteById);

// POST /api/routes
// Only admin can create routes.
router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createRoute
);

// PUT /api/routes/:id
// Only admin can update routes.
router.put(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateRoute
);

// DELETE /api/routes/:id
// Only admin can delete routes.
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  deleteRoute
);

export default router;
