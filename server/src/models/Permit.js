import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Permit = sequelize.define(
  "Permit",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    vehicle_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    franchise_no: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    issue_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    expiry_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("active", "expired", "suspended"),
      allowNull: false,
      defaultValue: "active",
    },
  },
  {
    tableName: "permits",
    timestamps: true,
    underscored: true,
  }
);

export default Permit;
