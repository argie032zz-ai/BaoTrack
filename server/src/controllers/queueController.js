import {
  QueueLog,
  Route,
  Terminal,
} from "../models/index.js";

const queueIncludes = [
  {
    model: Route,
    as: "route",
    attributes: [
      "id",
      "origin_barangay",
      "destination_barangay",
    ],
  },
  {
    model: Terminal,
    as: "terminal",
    attributes: [
      "id",
      "name",
      "location",
    ],
  },
];

const validateQueueData = (data) => {
  const {
    route_id,
    terminal_id,
    passenger_count,
    unit_count,
  } = data;

  const routeId = Number(route_id);
  const terminalId = Number(terminal_id);
  const passengerCount = Number(passenger_count);
  const unitCount = Number(unit_count);

  if (
    !Number.isInteger(routeId) ||
    routeId <= 0
  ) {
    return "A valid route is required.";
  }

  if (
    !Number.isInteger(terminalId) ||
    terminalId <= 0
  ) {
    return "A valid terminal is required.";
  }

  if (
    !Number.isInteger(passengerCount) ||
    passengerCount < 0
  ) {
    return "Passenger count must be a non-negative whole number.";
  }

  if (
    !Number.isInteger(unitCount) ||
    unitCount < 0
  ) {
    return "Vehicle count must be a non-negative whole number.";
  }

  return null;
};

// POST /api/queues
export const createQueueLog = async (req, res, next) => {
  try {
    const validationError = validateQueueData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      route_id,
      terminal_id,
      passenger_count,
      unit_count,
    } = req.body;

    const routeId = Number(route_id);
    const terminalId = Number(terminal_id);

    const [route, terminal] = await Promise.all([
      Route.findByPk(routeId),
      Terminal.findByPk(terminalId),
    ]);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found.",
      });
    }

    if (!terminal) {
      return res.status(404).json({
        success: false,
        message: "Terminal not found.",
      });
    }

    const createdQueueLog = await QueueLog.create({
      route_id: routeId,
      terminal_id: terminalId,
      passenger_count: Number(passenger_count),
      unit_count: Number(unit_count),
    });

    // Fetch the saved record with its route and terminal.
    const queueLog = await QueueLog.findByPk(
      createdQueueLog.id,
      {
        include: queueIncludes,
      }
    );

    return res.status(201).json({
      success: true,
      message: "Queue record created successfully.",
      queueLog,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/queues
export const getQueueLogs = async (req, res, next) => {
  try {
    const where = {};

    if (req.query.route_id) {
      where.route_id = Number(req.query.route_id);
    }

    if (req.query.terminal_id) {
      where.terminal_id = Number(req.query.terminal_id);
    }

    const queueLogs = await QueueLog.findAll({
      where,
      include: queueIncludes,
      order: [["logged_at", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: queueLogs.length,
      queueLogs,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/queues/:id
export const getQueueLogById = async (req, res, next) => {
  try {
    const queueLog = await QueueLog.findByPk(
      req.params.id,
      {
        include: queueIncludes,
      }
    );

    if (!queueLog) {
      return res.status(404).json({
        success: false,
        message: "Queue record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      queueLog,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/queues/:id
export const updateQueueLog = async (req, res, next) => {
  try {
    const queueLog = await QueueLog.findByPk(req.params.id);

    if (!queueLog) {
      return res.status(404).json({
        success: false,
        message: "Queue record not found.",
      });
    }

    const updatedData = {
      route_id: req.body.route_id ?? queueLog.route_id,
      terminal_id:
        req.body.terminal_id ?? queueLog.terminal_id,
      passenger_count:
        req.body.passenger_count ?? queueLog.passenger_count,
      unit_count:
        req.body.unit_count ?? queueLog.unit_count,
    };

    const validationError = validateQueueData(updatedData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const routeId = Number(updatedData.route_id);
    const terminalId = Number(updatedData.terminal_id);

    const [route, terminal] = await Promise.all([
      Route.findByPk(routeId),
      Terminal.findByPk(terminalId),
    ]);

    if (!route || !terminal) {
      return res.status(404).json({
        success: false,
        message: "Route or terminal not found.",
      });
    }

    await queueLog.update({
      route_id: routeId,
      terminal_id: terminalId,
      passenger_count: Number(updatedData.passenger_count),
      unit_count: Number(updatedData.unit_count),
    });

    // Return the updated record with its associations.
    const updatedQueueLog = await QueueLog.findByPk(
      queueLog.id,
      {
        include: queueIncludes,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Queue record updated successfully.",
      queueLog: updatedQueueLog,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/queues/:id
export const deleteQueueLog = async (req, res, next) => {
  try {
    const queueLog = await QueueLog.findByPk(req.params.id);

    if (!queueLog) {
      return res.status(404).json({
        success: false,
        message: "Queue record not found.",
      });
    }

    await queueLog.destroy();

    return res.status(200).json({
      success: true,
      message: "Queue record deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};