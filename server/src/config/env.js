import dotenv from "dotenv";

dotenv.config();

const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";

// Required environment variables
const requiredVariables = [
  "ADMIN_USERNAME",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "SESSION_SECRET",
];

for (const variable of requiredVariables) {
  if (!process.env[variable]?.trim()) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
}

// Server configuration
const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid PORT environment variable.");
}

// Session validation
if (isProduction && process.env.SESSION_SECRET.length < 32) {
  throw new Error(
    "SESSION_SECRET must contain at least 32 characters in production.",
  );
}

// Database configuration
const databaseUrl = process.env.DATABASE_URL || null;

// Support Railway MySQL variables and existing local DB variables
const databaseHost =
  process.env.DB_HOST || process.env.MYSQLHOST || "localhost";

const databasePort = Number(
  process.env.DB_PORT || process.env.MYSQLPORT || 3306,
);

const databaseName =
  process.env.DB_NAME || process.env.MYSQLDATABASE || "baotrack";

const databaseUsername = process.env.DB_USER || process.env.MYSQLUSER || "root";

const databasePassword =
  process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD ?? "";

if (
  !Number.isInteger(databasePort) ||
  databasePort < 1 ||
  databasePort > 65535
) {
  throw new Error("Invalid database port environment variable.");
}

const databaseDialect = process.env.DB_DIALECT || "mysql";

if (!["mysql", "postgres", "mariadb"].includes(databaseDialect)) {
  throw new Error("DB_DIALECT must be mysql, postgres, or mariadb.");
}

if (
  databaseUrl &&
  !databaseUrl.startsWith("mysql://") &&
  !databaseUrl.startsWith("mariadb://") &&
  !databaseUrl.startsWith("postgres://") &&
  !databaseUrl.startsWith("postgresql://")
) {
  throw new Error("DATABASE_URL has an unsupported database URL format.");
}

// Export application configuration
export const config = {
  port,
  nodeEnv,
  isProduction,

  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",

  // Admin credentials
  adminUsername: process.env.ADMIN_USERNAME,
  adminEmail: process.env.ADMIN_EMAIL.trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD,

  // Session
  sessionSecret: process.env.SESSION_SECRET,

  // Database
  database: {
    url: databaseUrl,
    name: databaseName,
    username: databaseUsername,
    password: databasePassword,
    host: databaseHost,
    port: databasePort,
    dialect: databaseDialect,
    logging: !isProduction,
  },

  // Email / SMTP
  mailer: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    username: process.env.SMTP_USER || "",
    password: process.env.SMTP_PASSWORD || "",
    from: process.env.MAIL_FROM || "",
  },

  // SMS / Twilio
  sms: {
    accountSid: process.env.TWILIO_ACCOUNT_SID || "",
    authToken: process.env.TWILIO_AUTH_TOKEN || "",
    fromNumber: process.env.TWILIO_PHONE_NUMBER || "",
  },

  // File uploads
  uploads: {
    disputeDirectory: "uploads/disputes",
    maxFileSize: 5 * 1024 * 1024,
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
};
