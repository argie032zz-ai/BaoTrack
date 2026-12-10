import { body, param } from "express-validator";

const validateFareAmount = (field) =>
  body(field)
    .notEmpty()
    .withMessage(`${field} is required.`)
    .isFloat({ min: 0, max: 100000 })
    .withMessage(`${field} must be between 0 and 100000.`)
    .toFloat();

export const createFareValidator = [
  body("route_id")
    .isInt({ min: 1 })
    .withMessage("A valid route ID is required.")
    .toInt(),

  validateFareAmount("regular"),
  validateFareAmount("student"),
  validateFareAmount("senior"),
];

export const updateFareValidator = [
  validateFareAmount("regular"),
  validateFareAmount("student"),
  validateFareAmount("senior"),
];

export const fareIdValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid fare ID.")
    .toInt(),
];