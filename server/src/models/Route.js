import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Route = sequelize.define(
  "Route",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    origin_barangay: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    destination_barangay: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    toda_group_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    travel_time_min: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    operating_hours: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    tableName: "routes",
    timestamps: true,
    underscored: true,
  }
);

export default Route;
