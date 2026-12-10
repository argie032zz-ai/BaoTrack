import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Vehicle = sequelize.define(
  "Vehicle",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    plate_number: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },

    driver_name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    // Links the vehicle to a registered driver account.
    driver_user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      unique: true,
      references: {
        model: "users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    },

    toda_group_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    terminal_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: "vehicles",
    timestamps: true,
    underscored: true,
  },
);

export default Vehicle;
