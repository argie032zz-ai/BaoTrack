import { body, param } from "express-validator";

const permitStatuses = ["active", "expired", "suspended"];

export const createPermitValidator = [
  body("vehicle_id")
    .isInt({ min: 1 })
    .withMessage("A valid vehicle ID is required.")
    .toInt(),

  body("franchise_no")
    .trim()
    .notEmpty()
    .withMessage("Franchise number is required."),

  body("issue_date")
    .isISO8601({ strict: true })
    .withMessage("A valid issue date is required.")
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Issue date must use YYYY-MM-DD format."),

  body("expiry_date")
    .isISO8601({ strict: true })
    .withMessage("A valid expiry date is required.")
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Expiry date must use YYYY-MM-DD format."),

  body("status")
    .optional()
    .isIn(permitStatuses)
    .withMessage("Invalid permit status."),
];

export const updatePermitValidator = [
  body("vehicle_id")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid vehicle ID.")
    .toInt(),

  body("franchise_no")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Franchise number cannot be empty."),

  body("issue_date")
    .optional()
    .isISO8601({ strict: true })
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Issue date must use YYYY-MM-DD format."),

  body("expiry_date")
    .optional()
    .isISO8601({ strict: true })
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Expiry date must use YYYY-MM-DD format."),

  body("status")
    .optional()
    .isIn(permitStatuses)
    .withMessage("Invalid permit status."),
];

export const permitIdValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid permit ID.")
    .toInt(),
];