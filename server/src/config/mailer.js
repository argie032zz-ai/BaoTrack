import nodemailer from "nodemailer";
import { config } from "./env.js";

const isMailerConfigured = Boolean(
  config.mailer.host &&
  config.mailer.username &&
  config.mailer.password &&
  config.mailer.from
);

export const transporter = isMailerConfigured
  ? nodemailer.createTransport({
      host: config.mailer.host,
      port: config.mailer.port,
      secure: config.mailer.secure,

      auth: {
        user: config.mailer.username,
        pass: config.mailer.password,
      },

      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    })
  : null;

export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}) => {
  if (!transporter) {
    throw new Error(
      "Email service is not configured. Check your SMTP environment variables."
    );
  }

  if (!to || !subject || (!text && !html)) {
    throw new Error(
      "Email recipient, subject, and message content are required."
    );
  }

  try {
    const result = await transporter.sendMail({
      from: config.mailer.from,
      to,
      subject,
      text,
      html,
    });

    return result;
  } catch (error) {
    console.error("Email sending failed:", error.message);
    throw new Error("Unable to send email.");
  }
};

export const verifyMailerConnection = async () => {
  if (!transporter) {
    console.warn(
      "Email service is not configured. Skipping SMTP verification."
    );
    return false;
  }

  try {
    await transporter.verify();
    console.log("Email service connection established successfully.");
    return true;
  } catch (error) {
    console.error(
      "Email service connection failed:",
      error.message
    );
    throw error;
  }
};
