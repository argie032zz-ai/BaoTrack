import { Router } from "express";

import {
  login,
  logout,
  getCurrentUser,
  register,
} from "../controllers/authController.js";

import {
  requestPasswordReset,
  verifyPasswordResetOtp,
  resetPassword,
} from "../controllers/passwordResetController.js";

import {
  loginValidator,
  registerValidator,
  forgotPasswordValidator,
  verifyOtpValidator,
  resetPasswordValidator,
} from "../validators/authValidators.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";

const router = Router();

// POST /api/auth/login
router.post("/login", loginValidator, validateRequest, login);

// POST /api/auth/logout
router.post("/logout", requireAuth, logout);

// GET /api/auth/me
router.get("/me", requireAuth, getCurrentUser);

// POST /api/auth/forgot-password
router.post(
  "/forgot-password",
  forgotPasswordValidator,
  validateRequest,
  requestPasswordReset,
);

// POST /api/auth/verify-otp
router.post(
  "/verify-otp",
  verifyOtpValidator,
  validateRequest,
  verifyPasswordResetOtp,
);

// POST /api/auth/reset-password
router.post(
  "/reset-password",
  resetPasswordValidator,
  validateRequest,
  resetPassword,
);

// POST /api/auth/resend-otp
router.post(
  "/resend-otp",
  forgotPasswordValidator,
  validateRequest,
  requestPasswordReset,
);

// POST /api/auth/register
router.post(
  "/register",
  registerValidator,
  validateRequest,
  register,
);

export default router;
