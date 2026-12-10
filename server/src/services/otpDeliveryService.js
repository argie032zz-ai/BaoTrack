import nodemailer from "nodemailer";
import twilio from "twilio";

import { config } from "../config/env.js";

export const sendEmailOtp = async (email, otp) => {
  const { host, port, secure, username, password, from } =
    config.mailer;

  if (!host || !username || !password || !from) {
    throw new Error("Email delivery is not configured.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: username,
      pass: password,
    },
  });

  await transporter.sendMail({
    from,
    to: email,
    subject: "BaoTrack Password Reset Verification",
    text: `Your BaoTrack password reset code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
        <h2>BaoTrack Password Reset</h2>
        <p>Use the verification code below to reset your password:</p>
        <h1 style="letter-spacing: 8px;">${otp}</h1>
        <p>This code expires in <strong>5 minutes</strong>.</p>
        <p>If you did not request a password reset, you can ignore this email.</p>
      </div>
    `,
  });
};

export const sendSmsOtp = async (phoneNumber, otp) => {
  const { accountSid, authToken, fromNumber } = config.sms;

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error("SMS delivery is not configured.");
  }

  if (!/^\+[1-9]\d{7,14}$/.test(phoneNumber)) {
    throw new Error("Phone number must use international E.164 format.");
  }

  const client = twilio(accountSid, authToken);

  await client.messages.create({
    body: `Your BaoTrack password reset code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
    from: fromNumber,
    to: phoneNumber,
  });
};
