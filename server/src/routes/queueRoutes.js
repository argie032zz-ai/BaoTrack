import { Router } from "express";

import {
  createQueueLog,
  getQueueLogs,
  getQueueLogById,
  updateQueueLog,
  deleteQueueLog,
} from "../controllers/queueController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// All queue endpoints require authentication.
router.use(requireAuth);

// GET /api/queues
router.get(
  "/",
  requireRole("admin", "dispatcher", "toda"),
  getQueueLogs
);

// GET /api/queues/:id
router.get(
  "/:id",
  requireRole("admin", "dispatcher", "toda"),
  getQueueLogById
);

// POST /api/queues
router.post(
  "/",
  requireRole("admin", "dispatcher", "toda"),
  createQueueLog
);

// PUT /api/queues/:id
router.put(
  "/:id",
  requireRole("admin", "dispatcher", "toda"),
  updateQueueLog
);

// DELETE /api/queues/:id
router.delete(
  "/:id",
  requireRole("admin", "dispatcher"),
  deleteQueueLog
);

export default router;
