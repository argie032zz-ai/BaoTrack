import { Router } from "express";

import {
  getUsers,
  getUserById,
  getMyProfile,
  updateMyProfile,
  createUser,
  updateUser,
  updateUserStatus,
  deleteInactiveUser,
} from "../controllers/userController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

import {
  createUserValidator,
  updateUserValidator,
  updateMyProfileValidator,
  updateUserStatusValidator,
  userIdValidator,
} from "../validators/userValidators.js";

import { validateRequest } from "../middleware/validateMiddleware.js";

const router = Router();

// Authenticated users can access and update only their own profile.
router.get("/me", requireAuth, getMyProfile);

router.put(
  "/me",
  requireAuth,
  updateMyProfileValidator,
  validateRequest,
  updateMyProfile
);

// All account-management endpoints below require admin access.
router.use(requireAuth, requireRole("admin"));

router.get("/", getUsers);

router.get(
  "/:id",
  userIdValidator,
  validateRequest,
  getUserById
);

router.post(
  "/",
  createUserValidator,
  validateRequest,
  createUser
);

router.put(
  "/:id",
  updateUserValidator,
  validateRequest,
  updateUser
);

router.patch(
  "/:id/status",
  updateUserStatusValidator,
  validateRequest,
  updateUserStatus
);

router.delete(
  "/:id",
  userIdValidator,
  validateRequest,
  deleteInactiveUser
);

export default router;
