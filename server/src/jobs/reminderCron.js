import cron from "node-cron";
import { Op } from "sequelize";

import Permit from "../models/Permit.js";
import { sendNotification } from "../services/notificationService.js";

let reminderTask = null;

const TIMEZONE = "Asia/Manila";
const REMINDER_DAYS = 30;

const getManilaDate = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

const addDays = (dateString, days) => {
  const date = new Date(`${dateString}T00:00:00.000Z`);

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

/**
 * Check permits and notify the configured administrator.
 */
export const runPermitReminderCheck = async () => {
  const today = getManilaDate();
  const reminderDate = addDays(today, REMINDER_DAYS);

  console.log("[Permit Reminder] Checking permit records...");

  // Mark permits whose expiry date has passed.
  const [expiredCount] = await Permit.update(
    { status: "expired" },
    {
      where: {
        status: "active",
        expiry_date: {
          [Op.lt]: today,
        },
      },
    }
  );

  // Find active permits expiring within the next 30 days.
  const upcomingPermits = await Permit.findAll({
    where: {
      status: "active",
      expiry_date: {
        [Op.between]: [today, reminderDate],
      },
    },
    order: [["expiry_date", "ASC"]],
  });

  console.log(
    `[Permit Reminder] ${expiredCount} permit(s) marked as expired.`
  );

  console.log(
    `[Permit Reminder] ${upcomingPermits.length} upcoming permit(s) found.`
  );

  if (upcomingPermits.length === 0) {
    return {
      expiredCount,
      upcomingCount: 0,
    };
  }

  const administratorEmail = process.env.PERMIT_ALERT_EMAIL;

  if (!administratorEmail) {
    console.warn(
      "[Permit Reminder] PERMIT_ALERT_EMAIL is not configured. " +
      "Upcoming permits were found, but no email was sent."
    );

    return {
      expiredCount,
      upcomingCount: upcomingPermits.length,
      emailSent: false,
    };
  }

  const permitList = upcomingPermits
    .map((permit) => {
      return (
        `Franchise number: ${permit.franchise_no}\n` +
        `Vehicle ID: ${permit.vehicle_id}\n` +
        `Expiry date: ${permit.expiry_date}\n`
      );
    })
    .join("\n-------------------------\n");

  try {
    await sendNotification({
      to: administratorEmail,
      subject: "BaoTrack: Upcoming Vehicle Permit Expirations",
      message:
        `The following vehicle permits will expire within ` +
        `${REMINDER_DAYS} days:\n\n${permitList}`,
    });

    console.log(
      "[Permit Reminder] Administrator notification sent successfully."
    );

    return {
      expiredCount,
      upcomingCount: upcomingPermits.length,
      emailSent: true,
    };
  } catch (error) {
    console.error(
      "[Permit Reminder] Unable to send notification:",
      error.message
    );

    return {
      expiredCount,
      upcomingCount: upcomingPermits.length,
      emailSent: false,
    };
  }
};

/**
 * Start the daily permit reminder.
 * Calling this function more than once will not create duplicate jobs.
 */
export const startPermitReminderJob = () => {
  if (reminderTask) {
    console.log("[Permit Reminder] Job is already running.");
    return reminderTask;
  }

  reminderTask = cron.schedule(
    "0 8 * * *",
    async () => {
      try {
        await runPermitReminderCheck();
      } catch (error) {
        console.error(
          "[Permit Reminder] Scheduled check failed:",
          error.message
        );
      }
    },
    {
      timezone: TIMEZONE,
    }
  );

  console.log(
    "[Permit Reminder] Daily job scheduled for 8:00 AM Philippine time."
  );

  return reminderTask;
};

/**
 * Stop the scheduled reminder job.
 */
export const stopPermitReminderJob = () => {
  if (reminderTask) {
    reminderTask.stop();
    reminderTask = null;

    console.log("[Permit Reminder] Job stopped.");
  }
};
