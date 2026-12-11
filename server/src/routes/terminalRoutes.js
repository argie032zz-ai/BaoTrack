import { Router } from "express";

import {
  createTerminal,
  getTerminals,
  getTerminalById,
  updateTerminal,
  deleteTerminal,
} from "../controllers/terminalController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// All terminal endpoints require authentication.
router.use(requireAuth);

// GET /api/terminals
// Admin, dispatcher, TODA, and drivers can view terminals.
router.get(
  "/",
  requireRole("admin", "dispatcher", "toda", "driver"),
  getTerminals
);

// GET /api/terminals/:id
router.get(
  "/:id",
  requireRole("admin", "dispatcher", "toda", "driver"),
  getTerminalById
);

// POST /api/terminals
// Only admin can create terminals.
router.post(
  "/",
  requireRole("admin"),
  createTerminal
);

// PUT /api/terminals/:id
// Only admin can update terminals.
router.put(
  "/:id",
  requireRole("admin"),
  updateTerminal
);

// DELETE /api/terminals/:id
// Only admin can delete terminals.
router.delete(
  "/:id",
  requireRole("admin"),
  deleteTerminal
);

export default router;
