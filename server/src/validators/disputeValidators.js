import { body, param } from "express-validator";

export const createDisputeValidator = [
  body("route_id")
    .isInt({ min: 1 })
    .withMessage("A valid route ID is required.")
    .toInt(),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Dispute description is required.")
    .isLength({ max: 5000 })
    .withMessage("Description cannot exceed 5000 characters."),
];

export const updateDisputeStatusValidator = [
  body("status")
    .isIn(["pending", "resolved", "rejected"])
    .withMessage("Invalid dispute status."),
];

export const disputeIdValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid dispute ID.")
    .toInt(),
];