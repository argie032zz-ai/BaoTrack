import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const PasswordResetOtp = sequelize.define(
  "PasswordResetOtp",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "CASCADE",
    },

    channel: {
      type: DataTypes.ENUM("email", "sms"),
      allowNull: false,
    },

    destination: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    otp_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    attempts: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    verified_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    reset_token_hash: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    reset_token_expires_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    consumed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "password_reset_otps",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ["user_id"],
      },
      {
        fields: ["expires_at"],
      },
    ],
  }
);

export default PasswordResetOtp;
