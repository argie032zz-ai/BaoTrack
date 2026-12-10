import { Router } from "express";

import {
  createDispatch,
  getDispatches,
  getDispatchById,
  updateDispatchStatus,
  deleteDispatch,
} from "../controllers/dispatchController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// All dispatch endpoints require authentication.
router.use(requireAuth);

// GET /api/dispatches
// Admin, dispatcher, TODA, and drivers can view dispatches.
// Drivers are restricted to their own vehicle by the controller.
router.get(
  "/",
  requireRole("admin", "dispatcher", "toda", "driver"),
  getDispatches
);

// GET /api/dispatches/:id
router.get(
  "/:id",
  requireRole("admin", "dispatcher", "toda", "driver"),
  getDispatchById
);

// POST /api/dispatches
// Only admin and dispatcher can assign vehicles.
router.post(
  "/",
  requireRole("admin", "dispatcher"),
  createDispatch
);

// PATCH /api/dispatches/:id/status
// Admin, dispatcher, and drivers can update dispatch status.
// Drivers can only update their own vehicle's dispatch.
router.patch(
  "/:id/status",
  requireRole("admin", "dispatcher", "driver"),
  updateDispatchStatus
);

// DELETE /api/dispatches/:id
// Only administrators can delete dispatch records.
router.delete(
  "/:id",
  requireRole("admin"),
  deleteDispatch
);

export default router;
