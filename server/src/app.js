import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import session from "express-session";
import SequelizeStoreFactory from "connect-session-sequelize";

import { config } from "./config/env.js";
import { sequelize } from "./models/index.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import apiRoutes from "./routes/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust Railway's reverse proxy in production.
if (config.isProduction) {
  app.set("trust proxy", 1);
}

// Security headers.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "img-src": [
          "'self'",
          "data:",
          "blob:",
          "https://res.cloudinary.com",
        ],
      },
    },
  })
);

// CORS configuration.
const allowedOrigins = config.frontendUrl
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS."));
    },
    credentials: true,
  })
);

// Serve uploaded dispute photos.
const uploadsDirectory = path.resolve(__dirname, "../uploads");
app.use("/uploads", express.static(uploadsDirectory));

// Request body parsing.
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Persistent MySQL session store.
const SequelizeStore = SequelizeStoreFactory(session.Store);

const sessionStore = new SequelizeStore({
  db: sequelize,
  tableName: "Sessions",
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: 2 * 60 * 60 * 1000,
  disableTouch: false,
});

// Session configuration.
app.use(
  session({
    name: "baotrack.sid",
    secret: config.sessionSecret,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: config.isProduction ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 2,
    },
  })
);

// Health check.
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "BaoTrack API is running.",
  });
});

// API routes.
app.use("/api", apiRoutes);

// Error handling.
app.use(notFound);
app.use(errorHandler);

export default app;
