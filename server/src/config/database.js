import { Sequelize } from "sequelize";
import { config } from "./env.js";

const databaseOptions = {
  dialect: config.database.dialect,
  logging: config.database.logging ? console.log : false,

  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },

  define: {
    timestamps: true,
    underscored: true,
  },
};

// Use DATABASE_URL when provided (useful for Railway).
// Otherwise, use individual database credentials.
const sequelize = config.database.url
  ? new Sequelize(config.database.url, {
      ...databaseOptions,
    })
  : new Sequelize(
      config.database.name,
      config.database.username,
      config.database.password,
      {
        ...databaseOptions,
        host: config.database.host,
        port: config.database.port,
      }
    );

export const testDatabaseConnection = async () => {
  try {
    await sequelize.authenticate();

    console.log("Database connection established successfully.");

    return true;
  } catch (error) {
    console.error(
      "Unable to connect to the database:",
      error.message
    );

    throw error;
  }
};

export const closeDatabaseConnection = async () => {
  try {
    await sequelize.close();

    console.log("Database connection closed.");
  } catch (error) {
    console.error("Error closing the database connection:", error.message);

    throw error;
  }
};

export { sequelize };

export default sequelize;
