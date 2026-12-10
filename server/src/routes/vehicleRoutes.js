import { Router } from "express";

import {
  createVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
} from "../controllers/vehicleController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// All vehicle endpoints require authentication.
router.use(requireAuth);

// GET /api/vehicles
// Admin, dispatcher, TODA, and drivers can view vehicles.
// Drivers are restricted to their own assigned vehicle by the controller.
router.get(
  "/",
  requireRole("admin", "dispatcher", "toda", "driver"),
  getVehicles
);

// GET /api/vehicles/:id
router.get(
  "/:id",
  requireRole("admin", "dispatcher", "toda", "driver"),
  getVehicleById
);

// POST /api/vehicles
// Only admin can register vehicles.
router.post(
  "/",
  requireRole("admin"),
  createVehicle
);

// PUT /api/vehicles/:id
// Only admin can update vehicles and driver assignments.
router.put(
  "/:id",
  requireRole("admin"),
  updateVehicle
);

// DELETE /api/vehicles/:id
// Only admin can delete vehicles.
router.delete(
  "/:id",
  requireRole("admin"),
  deleteVehicle
);

export default router;
