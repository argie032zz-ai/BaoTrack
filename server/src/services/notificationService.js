import { sendEmail } from "../config/mailer.js";

/**
 * Escape HTML characters before inserting user-provided
 * values into an HTML email.
 */
const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

/**
 * Send a general email notification.
 *
 * @param {object} options
 * @param {string} options.to
 * @param {string} options.subject
 * @param {string} options.message
 */
export const sendNotification = async ({
  to,
  subject,
  message,
}) => {
  if (!to || !subject || !message) {
    throw new Error(
      "Recipient, subject, and message are required."
    );
  }

  return sendEmail({
    to,
    subject,
    text: message,
    html: `<p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`,
  });
};

/**
 * Notify a user when their dispute status changes.
 *
 * @param {object} options
 * @param {string} options.recipientEmail
 * @param {number|string} options.disputeId
 * @param {string} options.status
 */
export const notifyDisputeStatus = async ({
  recipientEmail,
  disputeId,
  status,
}) => {
  if (!recipientEmail || !disputeId || !status) {
    throw new Error(
      "Recipient email, dispute ID, and status are required."
    );
  }

  const safeStatus = escapeHtml(status);

  return sendEmail({
    to: recipientEmail,
    subject: `BaoTrack: Dispute #${disputeId} Status Update`,
    text: `Your dispute #${disputeId} has been updated. New status: ${status}.`,
    html: `
      <h2>BaoTrack Dispute Update</h2>
      <p>Your dispute has been updated.</p>
      <p><strong>Dispute ID:</strong> ${escapeHtml(disputeId)}</p>
      <p><strong>New status:</strong> ${safeStatus}</p>
      <p>Please log in to BaoTrack to view more details.</p>
    `,
  });
};

/**
 * Notify a user about an upcoming permit expiry.
 *
 * @param {object} options
 * @param {string} options.recipientEmail
 * @param {string} options.franchiseNo
 * @param {string|Date} options.expiryDate
 */
export const notifyPermitExpiry = async ({
  recipientEmail,
  franchiseNo,
  expiryDate,
}) => {
  if (!recipientEmail || !franchiseNo || !expiryDate) {
    throw new Error(
      "Recipient email, franchise number, and expiry date are required."
    );
  }

  const parsedDate = new Date(expiryDate);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error("Invalid permit expiry date.");
  }

  const formattedDate = parsedDate.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Manila",
  });

  return sendEmail({
    to: recipientEmail,
    subject: "BaoTrack: Vehicle Permit Expiry Reminder",
    text:
      `Your vehicle permit ${franchiseNo} is scheduled to expire on ` +
      `${formattedDate}. Please arrange for its renewal.`,
    html: `
      <h2>BaoTrack Permit Reminder</h2>
      <p>This is a reminder that your vehicle permit is approaching its expiry date.</p>
      <p><strong>Franchise number:</strong> ${escapeHtml(franchiseNo)}</p>
      <p><strong>Expiry date:</strong> ${escapeHtml(formattedDate)}</p>
      <p>Please arrange for permit renewal before the expiry date.</p>
    `,
  });
};
