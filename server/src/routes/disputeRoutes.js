import { Router } from "express";

import {
  createDispute,
  getDisputes,
  getMyDisputes,
  getDisputeById,
  updateDisputeStatus,
  deleteDispute,
} from "../controllers/disputeController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { uploadDisputePhoto } from "../config/multer.js";
import { validateRequest } from "../middleware/validateMiddleware.js";

import {
  createDisputeValidator,
  updateDisputeStatusValidator,
  disputeIdValidator,
} from "../validators/disputeValidators.js";

const router = Router();

// Submit a dispute.
router.post(
  "/",
  requireAuth,
  uploadDisputePhoto,
  createDisputeValidator,
  validateRequest,
  createDispute
);

// View all disputes.
// TODA is included because the current TODA dashboard displays disputes.
// This currently grants access to all disputes, not only one TODA group.
router.get(
  "/",
  requireAuth,
  requireRole("admin", "dispatcher", "toda"),
  getDisputes
);

// View only the logged-in user's disputes.
router.get(
  "/my",
  requireAuth,
  requireRole("commuter"),
  getMyDisputes
);

// View a single dispute.
// Ownership is checked in the controller.
router.get(
  "/:id",
  requireAuth,
  disputeIdValidator,
  validateRequest,
  getDisputeById
);

// Update dispute status.
router.patch(
  "/:id/status",
  requireAuth,
  requireRole("admin", "dispatcher"),
  disputeIdValidator,
  updateDisputeStatusValidator,
  validateRequest,
  updateDisputeStatus
);

// Delete a dispute.
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  disputeIdValidator,
  validateRequest,
  deleteDispute
);

export default router;