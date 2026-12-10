import {
  sequelize,
  Dispatch,
  User,
  Route,
  Vehicle,
  Terminal,
} from "../models/index.js";

import { Op, Transaction } from "sequelize";

const ACTIVE_STATUSES = ["Assigned", "Preparing", "Departed"];

const STATUS_TRANSITIONS = {
  Assigned: "Preparing",
  Preparing: "Departed",
  Departed: "Arrived",
};

const dispatchIncludes = [
  {
    model: Route,
    as: "route",
    attributes: [
      "id",
      "origin_barangay",
      "destination_barangay",
      "travel_time_min",
    ],
  },
  {
    model: Vehicle,
    as: "vehicle",
    attributes: [
      "id",
      "plate_number",
      "driver_name",
      "driver_user_id",
      "terminal_id",
    ],
    include: [
      {
        model: User,
        as: "driver",
        attributes: ["id", "name", "email", "role"],
      },
    ],
  },
  {
    model: Terminal,
    as: "terminal",
    attributes: ["id", "name", "location"],
  },
  {
    model: User,
    as: "dispatcher",
    attributes: ["id", "name", "email"],
  },
];

const parsePositiveInteger = (value) => {
  const number = Number(value);

  return Number.isInteger(number) && number > 0 ? number : null;
};

// POST /api/dispatches
export const createDispatch = async (req, res, next) => {
  const routeId = parsePositiveInteger(req.body.route_id);
  const vehicleId = parsePositiveInteger(req.body.vehicle_id);
  const terminalId = parsePositiveInteger(req.body.terminal_id);
  const passengerCount = parsePositiveInteger(req.body.passenger_count);

  if (!routeId || !vehicleId || !terminalId) {
    return res.status(400).json({
      success: false,
      message: "Valid route, vehicle, and terminal are required.",
    });
  }

  if (!passengerCount) {
    return res.status(400).json({
      success: false,
      message: "Passenger count must be a positive whole number.",
    });
  }

  try {
    const createdDispatch = await sequelize.transaction(
      {
        isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
      },
      async (transaction) => {
        // Lock the vehicle so concurrent dispatch requests
        // cannot assign it twice.
        const vehicle = await Vehicle.findByPk(vehicleId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!vehicle) {
          const error = new Error("Vehicle not found.");
          error.statusCode = 404;
          throw error;
        }

        if (!vehicle.driver_user_id) {
          const error = new Error(
            "This vehicle does not have an assigned driver account.",
          );
          error.statusCode = 400;
          throw error;
        }

        if (!vehicle.terminal_id) {
          const error = new Error(
            "This vehicle does not have an assigned terminal.",
          );
          error.statusCode = 400;
          throw error;
        }

        if (Number(vehicle.terminal_id) !== terminalId) {
          const error = new Error(
            "The selected terminal does not match the vehicle's assigned terminal.",
          );
          error.statusCode = 400;
          throw error;
        }

        const driver = await User.findByPk(vehicle.driver_user_id, {
          transaction,
        });

        if (!driver || driver.role !== "driver") {
          const error = new Error(
            "The vehicle must have a valid driver account.",
          );
          error.statusCode = 400;
          throw error;
        }

        if (!driver.is_active) {
          const error = new Error("The assigned driver account is inactive.");
          error.statusCode = 400;
          throw error;
        }

        const [route, terminal] = await Promise.all([
          Route.findByPk(routeId, { transaction }),
          Terminal.findByPk(terminalId, { transaction }),
        ]);

        if (!route) {
          const error = new Error("Route not found.");
          error.statusCode = 404;
          throw error;
        }

        if (!terminal) {
          const error = new Error("Terminal not found.");
          error.statusCode = 404;
          throw error;
        }

        const existingDispatch = await Dispatch.findOne({
          where: {
            vehicle_id: vehicleId,
            status: {
              [Op.in]: ACTIVE_STATUSES,
            },
          },
          transaction,
        });

        if (existingDispatch) {
          const error = new Error(
            "This vehicle already has an active dispatch.",
          );
          error.statusCode = 409;
          throw error;
        }

        return Dispatch.create(
          {
            route_id: routeId,
            vehicle_id: vehicleId,
            terminal_id: terminalId,
            passenger_count: passengerCount,
            status: "Assigned",
            assigned_by: req.session.user.id,
          },
          { transaction },
        );
      },
    );

    const dispatch = await Dispatch.findByPk(createdDispatch.id, {
      include: dispatchIncludes,
    });

    return res.status(201).json({
      success: true,
      message: "Vehicle dispatched successfully.",
      dispatch,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// GET /api/dispatches
export const getDispatches = async (req, res, next) => {
  try {
    const where = {};

    if (req.query.status) {
      where.status = req.query.status;
    }

    if (req.query.route_id) {
      const routeId = parsePositiveInteger(req.query.route_id);

      if (!routeId) {
        return res.status(400).json({
          success: false,
          message: "Invalid route ID.",
        });
      }

      where.route_id = routeId;
    }

    if (req.query.terminal_id) {
      const terminalId = parsePositiveInteger(req.query.terminal_id);

      if (!terminalId) {
        return res.status(400).json({
          success: false,
          message: "Invalid terminal ID.",
        });
      }

      where.terminal_id = terminalId;
    }

    // Drivers can only view dispatches for their own vehicle.
    if (req.session.user.role === "driver") {
      const vehicle = await Vehicle.findOne({
        where: {
          driver_user_id: req.session.user.id,
        },
        attributes: ["id"],
      });

      if (!vehicle) {
        return res.status(200).json({
          success: true,
          count: 0,
          dispatches: [],
        });
      }

      where.vehicle_id = vehicle.id;
    }

    const dispatches = await Dispatch.findAll({
      where,
      include: dispatchIncludes,
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: dispatches.length,
      dispatches,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dispatches/:id
export const getDispatchById = async (req, res, next) => {
  try {
    const dispatchId = parsePositiveInteger(req.params.id);

    if (!dispatchId) {
      return res.status(400).json({
        success: false,
        message: "Invalid dispatch ID.",
      });
    }

    const where = { id: dispatchId };

    if (req.session.user.role === "driver") {
      const vehicle = await Vehicle.findOne({
        where: {
          driver_user_id: req.session.user.id,
        },
        attributes: ["id"],
      });

      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: "Dispatch not found.",
        });
      }

      where.vehicle_id = vehicle.id;
    }

    const dispatch = await Dispatch.findOne({
      where,
      include: dispatchIncludes,
    });

    if (!dispatch) {
      return res.status(404).json({
        success: false,
        message: "Dispatch not found.",
      });
    }

    return res.status(200).json({
      success: true,
      dispatch,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/dispatches/:id/status
export const updateDispatchStatus = async (req, res, next) => {
  try {
    const dispatchId = parsePositiveInteger(req.params.id);
    const nextStatus = req.body.status;

    if (!dispatchId) {
      return res.status(400).json({
        success: false,
        message: "Invalid dispatch ID.",
      });
    }

    // console.log("DISPATCH STATUS DEBUG:", {
    //   body: req.body,
    //   status: req.body?.status,
    //   statusType: typeof req.body?.status,
    // });

    if (!Object.values(STATUS_TRANSITIONS).includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or unsupported dispatch status.",
      });
    }

    const dispatch = await Dispatch.findByPk(dispatchId);

    if (!dispatch) {
      return res.status(404).json({
        success: false,
        message: "Dispatch not found.",
      });
    }

    // Drivers may only update their own vehicle's dispatch.
    if (req.session.user.role === "driver") {
      const vehicle = await Vehicle.findOne({
        where: {
          id: dispatch.vehicle_id,
          driver_user_id: req.session.user.id,
        },
      });

      if (!vehicle) {
        return res.status(403).json({
          success: false,
          message: "You can only update your own dispatch.",
        });
      }
    }

    const expectedNextStatus = STATUS_TRANSITIONS[dispatch.status];

    if (nextStatus !== expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition. The next status must be ${expectedNextStatus || "none"}.`,
      });
    }

    await dispatch.update({
      status: nextStatus,
    });

    const updatedDispatch = await Dispatch.findByPk(dispatch.id, {
      include: dispatchIncludes,
    });

    return res.status(200).json({
      success: true,
      message: "Dispatch status updated successfully.",
      dispatch: updatedDispatch,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/dispatches/:id
export const deleteDispatch = async (req, res, next) => {
  try {
    const dispatchId = parsePositiveInteger(req.params.id);

    if (!dispatchId) {
      return res.status(400).json({
        success: false,
        message: "Invalid dispatch ID.",
      });
    }

    const dispatch = await Dispatch.findByPk(dispatchId);

    if (!dispatch) {
      return res.status(404).json({
        success: false,
        message: "Dispatch not found.",
      });
    }

    await dispatch.destroy();

    return res.status(200).json({
      success: true,
      message: "Dispatch deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
