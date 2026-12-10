import {
  randomInt,
  randomBytes,
  createHmac,
  timingSafeEqual,
} from "crypto";

import { config } from "../config/env.js";

const OTP_EXPIRATION_MINUTES = 5;
const RESET_TOKEN_EXPIRATION_MINUTES = 10;

const hashValue = (value) => {
  return createHmac("sha256", config.sessionSecret)
    .update(value)
    .digest("hex");
};

export const generateOtp = () => {
  return randomInt(0, 1000000)
    .toString()
    .padStart(6, "0");
};

export const hashOtp = (otp) => {
  return hashValue(`baotrack-otp:${otp}`);
};

export const verifyOtpHash = (otp, storedHash) => {
  const suppliedHash = Buffer.from(hashOtp(otp), "hex");
  const expectedHash = Buffer.from(storedHash, "hex");

  if (suppliedHash.length !== expectedHash.length) {
    return false;
  }

  return timingSafeEqual(suppliedHash, expectedHash);
};

export const generateResetToken = () => {
  return randomBytes(32).toString("hex");
};

export const hashResetToken = (token) => {
  return hashValue(`baotrack-reset:${token}`);
};

export const verifyResetTokenHash = (token, storedHash) => {
  const suppliedHash = Buffer.from(hashResetToken(token), "hex");
  const expectedHash = Buffer.from(storedHash, "hex");

  if (suppliedHash.length !== expectedHash.length) {
    return false;
  }

  return timingSafeEqual(suppliedHash, expectedHash);
};

export const getOtpExpiration = () => {
  return new Date(
    Date.now() + OTP_EXPIRATION_MINUTES * 60 * 1000
  );
};

export const getResetTokenExpiration = () => {
  return new Date(
    Date.now() + RESET_TOKEN_EXPIRATION_MINUTES * 60 * 1000
  );
};
