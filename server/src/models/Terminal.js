import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Terminal = sequelize.define(
  "Terminal",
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
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    toda_group_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: "terminals",
    timestamps: true,
    underscored: true,
  }
);

export default Terminal;
