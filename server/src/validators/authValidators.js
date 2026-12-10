import { body } from "express-validator";

// Login validation
export const loginValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required."),
];

// Forgot password validation
export const forgotPasswordValidator = [
  body("channel")
    .trim()
    .isIn(["email", "sms"])
    .withMessage("Choose email or SMS as the delivery method."),

  body("destination")
    .trim()
    .notEmpty()
    .withMessage("Email address or phone number is required.")
    .isLength({ max: 255 })
    .withMessage("Destination is too long.")
    .custom((value, { req }) => {
      if (req.body.channel === "email") {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }

      if (req.body.channel === "sms") {
        return /^\+[1-9]\d{7,14}$/.test(value);
      }

      return false;
    })
    .withMessage("Enter a valid email address or international phone number."),
];

// OTP verification validation
export const verifyOtpValidator = [
  body("channel")
    .trim()
    .isIn(["email", "sms"])
    .withMessage("Invalid delivery method."),

  body("destination")
    .trim()
    .notEmpty()
    .withMessage("Destination is required.")
    .isLength({ max: 255 })
    .withMessage("Destination is too long."),

  body("otp")
    .trim()
    .matches(/^\d{6}$/)
    .withMessage("Enter a valid six-digit verification code."),
];

// Password reset validation
export const resetPasswordValidator = [
  body("resetToken")
    .trim()
    .notEmpty()
    .withMessage("Reset token is required."),

  body("newPassword")
    .isString()
    .withMessage("Password must be a string.")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters."),
];

// Registration validation
export const registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Full name is required.")
    .isLength({ min: 2, max: 150 })
    .withMessage("Name must be between 2 and 150 characters."),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail(),

  body("phone_number")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required.")
    .matches(/^\+[1-9]\d{7,14}$/)
    .withMessage("Enter a valid international phone number."),

  body("password")
    .isString()
    .withMessage("Password must be a string.")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters."),

  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match."),
];