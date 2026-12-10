import { body, param } from "express-validator";

export const createQueueValidator = [
  body("route_id")
    .isInt({ min: 1 })
    .withMessage("A valid route ID is required.")
    .toInt(),

  body("terminal_id")
    .isInt({ min: 1 })
    .withMessage("A valid terminal ID is required.")
    .toInt(),

  body("passenger_count")
    .isInt({ min: 0 })
    .withMessage("Passenger count must be a non-negative whole number.")
    .toInt(),

  body("unit_count")
    .isInt({ min: 0 })
    .withMessage("Vehicle count must be a non-negative whole number.")
    .toInt(),
];

export const updateQueueValidator = [
  body("route_id")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid route ID.")
    .toInt(),

  body("terminal_id")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid terminal ID.")
    .toInt(),

  body("passenger_count")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Invalid passenger count.")
    .toInt(),

  body("unit_count")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Invalid vehicle count.")
    .toInt(),
];

export const queueIdValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid queue record ID.")
    .toInt(),
];