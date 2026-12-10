import { body, param } from "express-validator";

const ALLOWED_ROLES = ["commuter", "dispatcher", "toda", "driver"];

export const createUserValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ max: 150 })
    .withMessage("Name cannot exceed 150 characters."),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage("Email cannot exceed 255 characters."),

  body("password")
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters."),

  body("role")
    .notEmpty()
    .withMessage("User role is required.")
    .isIn(ALLOWED_ROLES)
    .withMessage("Invalid user role."),
];

export const updateUserValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid user ID."),

  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty.")
    .isLength({ max: 150 })
    .withMessage("Name cannot exceed 150 characters."),

  body("email")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Email cannot be empty.")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage("Email cannot exceed 255 characters."),

  body("role")
    .optional()
    .isIn(ALLOWED_ROLES)
    .withMessage("Invalid user role."),
];

// Authenticated users can update their own personal information.
export const updateMyProfileValidator = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty.")
    .isLength({ max: 150 })
    .withMessage("Name cannot exceed 150 characters."),

  body("email")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Email cannot be empty.")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage("Email cannot exceed 255 characters."),

  body("phone_number")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .matches(/^\+[1-9]\d{7,14}$/)
    .withMessage("Enter a valid international phone number."),
];

export const updateUserStatusValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid user ID."),

  body("is_active")
    .isBoolean({ strict: true })
    .withMessage("Account status must be true or false."),
];

export const userIdValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid user ID."),
];
