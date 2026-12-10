import { Router } from "express";

import {
  createFare,
  getFares,
  getFareById,
  updateFare,
  deleteFare,
} from "../controllers/fareController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// GET /api/fares
// Public access to fare information.
router.get("/", getFares);

// GET /api/fares/:id
// Public access to a specific fare.
router.get("/:id", getFareById);

// POST /api/fares
// Only admin can create fares.
router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createFare
);

// PUT /api/fares/:id
// Only admin can update fares.
router.put(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateFare
);

// DELETE /api/fares/:id
// Only admin can delete fares.
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  deleteFare
);

export default router;
