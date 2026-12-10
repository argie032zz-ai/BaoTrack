import { body, param } from "express-validator";

export const createRouteValidator = [
  body("origin_barangay")
    .trim()
    .notEmpty()
    .withMessage("Origin barangay is required."),

  body("destination_barangay")
    .trim()
    .notEmpty()
    .withMessage("Destination barangay is required."),

  body("travel_time_min")
    .isInt({ min: 1 })
    .withMessage("Travel time must be a positive whole number.")
    .toInt(),

  body("toda_group_id")
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage("TODA group ID must be a positive integer.")
    .toInt(),

  body("operating_hours")
    .optional({ nullable: true })
    .isString()
    .withMessage("Operating hours must be text.")
    .trim(),
];

export const routeIdValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid route ID.")
    .toInt(),
];