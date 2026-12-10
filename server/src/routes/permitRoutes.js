import { Router } from "express";

import {
  createPermit,
  getPermits,
  getPermitById,
  updatePermit,
  deletePermit,
} from "../controllers/permitController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// All permit endpoints require authentication.
router.use(requireAuth);

// GET /api/permits
// Admin and TODA users can view permits.
router.get(
  "/",
  requireRole("admin", "toda"),
  getPermits
);

// GET /api/permits/:id
router.get(
  "/:id",
  requireRole("admin", "toda"),
  getPermitById
);

// POST /api/permits
// Only admin can register permits.
router.post(
  "/",
  requireRole("admin"),
  createPermit
);

// PUT /api/permits/:id
// Only admin can update permits.
router.put(
  "/:id",
  requireRole("admin"),
  updatePermit
);

// DELETE /api/permits/:id
// Only admin can delete permits.
router.delete(
  "/:id",
  requireRole("admin"),
  deletePermit
);

export default router;
