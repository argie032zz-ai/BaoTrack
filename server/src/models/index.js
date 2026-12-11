import { sequelize } from "../config/database.js";

import User from "./User.js";
import TodaGroup from "./TodaGroup.js";
import Terminal from "./Terminal.js";
import Route from "./Route.js";
import Fare from "./Fare.js";
import Vehicle from "./Vehicle.js";
import Permit from "./Permit.js";
import QueueLog from "./QueueLog.js";
import Dispute from "./Dispute.js";
import Dispatch from "./Dispatch.js";
import PasswordResetOtp from "./PasswordResetOtp.js";

// PASSWORD RESET OTP RELATIONSHIP
User.hasMany(PasswordResetOtp, {
  foreignKey: "user_id",
  as: "passwordResetOtps",
  onDelete: "CASCADE",
});

PasswordResetOtp.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

// TODA GROUP RELATIONSHIPS
TodaGroup.hasMany(Terminal, {
  foreignKey: "toda_group_id",
  as: "terminals",
});

Terminal.belongsTo(TodaGroup, {
  foreignKey: "toda_group_id",
  as: "todaGroup",
});

TodaGroup.hasMany(Route, {
  foreignKey: "toda_group_id",
  as: "routes",
});

Route.belongsTo(TodaGroup, {
  foreignKey: "toda_group_id",
  as: "todaGroup",
});

// USER-VEHICLE RELATIONSHIP
User.hasOne(Vehicle, {
  foreignKey: "driver_user_id",
  as: "assignedVehicle",
});

Vehicle.belongsTo(User, {
  foreignKey: "driver_user_id",
  as: "driver",
});

// DISPATCH RELATIONSHIPS
Route.hasMany(Dispatch, {
  foreignKey: "route_id",
  as: "dispatches",
});

Dispatch.belongsTo(Route, {
  foreignKey: "route_id",
  as: "route",
});

Vehicle.hasMany(Dispatch, {
  foreignKey: "vehicle_id",
  as: "dispatches",
});

Dispatch.belongsTo(Vehicle, {
  foreignKey: "vehicle_id",
  as: "vehicle",
});

Terminal.hasMany(Dispatch, {
  foreignKey: "terminal_id",
  as: "dispatches",
});

Dispatch.belongsTo(Terminal, {
  foreignKey: "terminal_id",
  as: "terminal",
});

User.hasMany(Dispatch, {
  foreignKey: "assigned_by",
  as: "assignedDispatches",
});

Dispatch.belongsTo(User, {
  foreignKey: "assigned_by",
  as: "dispatcher",
});

// USER-DISPUTE RELATIONSHIPS
User.hasMany(Dispute, {
  foreignKey: "reported_by",
  as: "disputes",
});

Dispute.belongsTo(User, {
  foreignKey: "reported_by",
  as: "reporter",
});

// ROUTE RELATIONSHIPS
Route.hasOne(Fare, {
  foreignKey: "route_id",
  as: "fare",
});

Fare.belongsTo(Route, {
  foreignKey: "route_id",
  as: "route",
});

Route.hasMany(QueueLog, {
  foreignKey: "route_id",
  as: "queueLogs",
});

QueueLog.belongsTo(Route, {
  foreignKey: "route_id",
  as: "route",
});

Route.hasMany(Dispute, {
  foreignKey: "route_id",
  as: "disputes",
});

Dispute.belongsTo(Route, {
  foreignKey: "route_id",
  as: "route",
});

// TERMINAL RELATIONSHIPS
Terminal.hasMany(Vehicle, {
  foreignKey: "terminal_id",
  as: "vehicles",
});

Vehicle.belongsTo(Terminal, {
  foreignKey: "terminal_id",
  as: "terminal",
});

Terminal.hasMany(QueueLog, {
  foreignKey: "terminal_id",
  as: "queueLogs",
});

QueueLog.belongsTo(Terminal, {
  foreignKey: "terminal_id",
  as: "terminal",
});

// VEHICLE-PERMIT RELATIONSHIPS
Vehicle.hasMany(Permit, {
  foreignKey: "vehicle_id",
  as: "permits",
});

Permit.belongsTo(Vehicle, {
  foreignKey: "vehicle_id",
  as: "vehicle",
});

// EXPORT DATABASE CONNECTION AND MODELS
export {
  sequelize,
  User,
  TodaGroup,
  Terminal,
  Route,
  Fare,
  Vehicle,
  Permit,
  QueueLog,
  Dispute,
  Dispatch,
  PasswordResetOtp,
};

export default {
  sequelize,
  User,
  TodaGroup,
  Terminal,
  Route,
  Fare,
  Vehicle,
  Permit,
  QueueLog,
  Dispute,
  Dispatch,
  PasswordResetOtp,
};
