import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Dispatch = sequelize.define(
  "Dispatch",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    route_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "routes",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },

    vehicle_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "vehicles",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },

    terminal_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "terminals",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },

    passenger_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },

    status: {
      type: DataTypes.ENUM(
        "Assigned",
        "Preparing",
        "Departed",
        "Arrived"
      ),
      allowNull: false,
      defaultValue: "Assigned",
    },

    assigned_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
  },
  {
    tableName: "dispatches",
    timestamps: true,
    underscored: true,
  }
);

export default Dispatch;
