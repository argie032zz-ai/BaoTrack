import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const TodaGroup = sequelize.define(
  "TodaGroup",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    tableName: "toda_groups",
    timestamps: true,
    underscored: true,
  }
);

export default TodaGroup;
