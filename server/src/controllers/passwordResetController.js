import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import { config } from "../config/env.js";
import { sequelize, User, PasswordResetOtp } from "../models/index.js";

import { sendEmailOtp, sendSmsOtp } from "../services/otpDeliveryService.js";

import {
  generateOtp,
  hashOtp,
  verifyOtpHash,
  generateResetToken,
  hashResetToken,
  verifyResetTokenHash,
  getOtpExpiration,
  getResetTokenExpiration,
} from "../services/passwordResetService.js";

const GENERIC_MESSAGE =
  "If the account is eligible, a verification code will be sent.";

const findUserByDestination = async (channel, destination) => {
  if (channel === "email") {
    return User.findOne({
      where: { email: destination },
    });
  }

  return User.findOne({
    where: { phone_number: destination },
  });
};

// POST /api/auth/forgot-password
export const requestPasswordReset = async (req, res, next) => {
  try {
    const channel = req.body.channel;
    let destination = req.body.destination?.trim();

    if (!["email", "sms"].includes(channel) || !destination) {
      return res.status(400).json({
        success: false,
        message: "A valid delivery method and destination are required.",
      });
    }

    if (channel === "email") {
      destination = destination.toLowerCase();
    }

    const user = await findUserByDestination(channel, destination);

    if (!user || !user.is_active) {
      return res.status(200).json({
        success: true,
        message: GENERIC_MESSAGE,
      });
    }

    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    const sixtySecondsAgo = new Date(Date.now() - 60 * 1000);

    const recentRequests = await PasswordResetOtp.count({
      where: {
        user_id: user.id,
        channel,
        createdAt: {
          [Op.gte]: fifteenMinutesAgo,
        },
      },
    });

    const latestRequest = await PasswordResetOtp.findOne({
      where: {
        user_id: user.id,
        channel,
      },
      order: [["createdAt", "DESC"]],
    });

    if (
      recentRequests >= 3 ||
      (latestRequest && latestRequest.createdAt >= sixtySecondsAgo)
    ) {
      return res.status(200).json({
        success: true,
        message: GENERIC_MESSAGE,
      });
    }

    // Invalidate previous unused codes.
    await PasswordResetOtp.update(
      {
        consumed_at: new Date(),
      },
      {
        where: {
          user_id: user.id,
          channel,
          consumed_at: null,
        },
      },
    );

    const otp = generateOtp();

    const record = await PasswordResetOtp.create({
      user_id: user.id,
      channel,
      destination,
      otp_hash: hashOtp(otp),
      expires_at: getOtpExpiration(),
    });

    if (config.nodeEnv !== "development") {
      try {
        if (channel === "email") {
          await sendEmailOtp(destination, otp);
        } else {
          await sendSmsOtp(destination, otp);
        }
      } catch (deliveryError) {
        await record.destroy();

        console.error("Password reset delivery failed:", deliveryError.message);

        return res.status(200).json({
          success: true,
          message: GENERIC_MESSAGE,
        });
      }
    }

    const response = {
      success: true,
      message: GENERIC_MESSAGE,
    };

    if (config.nodeEnv === "development") {
      response.developmentOtp = otp;
    }

    return res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/verify-otp
export const verifyPasswordResetOtp = async (req, res, next) => {
  try {
    const channel = req.body.channel;
    let destination = req.body.destination?.trim();
    const otp = req.body.otp?.trim();

    if (
      !["email", "sms"].includes(channel) ||
      !destination ||
      !/^\d{6}$/.test(otp || "")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification request.",
      });
    }

    if (channel === "email") {
      destination = destination.toLowerCase();
    }

    const user = await findUserByDestination(channel, destination);

    if (!user || !user.is_active) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification code.",
      });
    }

    const resetToken = generateResetToken();

    const verificationResult = await sequelize.transaction(
      async (transaction) => {
        const record = await PasswordResetOtp.findOne({
          where: {
            user_id: user.id,
            channel,
            destination,
            consumed_at: null,
            expires_at: {
              [Op.gt]: new Date(),
            },
          },
          order: [["createdAt", "DESC"]],
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!record || record.attempts >= 5 || record.verified_at) {
          return false;
        }

        const isValid = verifyOtpHash(otp, record.otp_hash);

        if (!isValid) {
          await record.increment({ attempts: 1 }, { transaction });

          return false;
        }

        await record.update(
          {
            verified_at: new Date(),
            reset_token_hash: hashResetToken(resetToken),
            reset_token_expires_at: getResetTokenExpiration(),
          },
          { transaction },
        );

        return true;
      },
    );

    if (!verificationResult) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification code.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Verification successful.",
      resetToken,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reset-password
export const resetPassword = async (req, res, next) => {
  try {
    const resetToken = req.body.resetToken?.trim();
    const newPassword = req.body.newPassword;

    if (
      !resetToken ||
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid reset token and password of at least 8 characters are required.",
      });
    }

    const tokenHash = hashResetToken(resetToken);
    const passwordHash = await bcrypt.hash(newPassword, 12);

    const resetResult = await sequelize.transaction(async (transaction) => {
      const record = await PasswordResetOtp.findOne({
        where: {
          reset_token_hash: tokenHash,
          reset_token_expires_at: {
            [Op.gt]: new Date(),
          },
          verified_at: {
            [Op.ne]: null,
          },
          consumed_at: null,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (
        !record ||
        !verifyResetTokenHash(resetToken, record.reset_token_hash)
      ) {
        return false;
      }

      const user = await User.findByPk(record.user_id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!user || !user.is_active) {
        return false;
      }

      await user.update(
        {
          password_hash: passwordHash,
        },
        { transaction },
      );

      // Invalidate all outstanding reset requests for this user.
      await PasswordResetOtp.update(
        {
          consumed_at: new Date(),
          reset_token_hash: null,
          reset_token_expires_at: null,
        },
        {
          where: {
            user_id: user.id,
            consumed_at: null,
          },
          transaction,
        },
      );

      return true;
    });

    if (!resetResult) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset session.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password reset successful. You can now log in.",
    });
  } catch (error) {
    next(error);
  }
};
