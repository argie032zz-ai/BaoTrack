import app from "./app.js";
import { config } from "./config/env.js";
import { sequelize } from "./models/index.js";
import { testDatabaseConnection } from "./config/database.js";
import { startPermitReminderJob } from "./jobs/reminderCron.js";
import seedAdmin from "./seeders/adminSeeder.js";

const startServer = async () => {
  try {
    // 1. Test the database connection.
    await testDatabaseConnection();

    // 2. Create missing database tables.
    await sequelize.sync();

    console.log("Database tables synchronized successfully.");

    // 3. Create the initial admin account if necessary.
    await seedAdmin();

    // 4. Start the Express server.
    const server = app.listen(config.port, () => {
      console.log("-------------------");
      console.log("BaoTrack's Backend");
      console.log("-------------------");

      console.log(
        `Server running at http://localhost:${config.port}`
      );

      console.log(`Environment: ${config.nodeEnv}`);
      console.log("Database connected.");
      console.log("API is ready.");

      // 5. Start the permit reminder job.
      startPermitReminderJob();
    });

    // 6. Graceful shutdown.
    const shutdown = (signal) => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        try {
          await sequelize.close();

          console.log("Database connection closed.");
          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error);
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

  } catch (error) {
    console.error("Unable to start BaoTrack:", error);
    process.exit(1);
  }
};

startServer();
