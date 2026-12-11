import {
  Terminal,
  Vehicle,
  QueueLog,
  Dispatch,
} from "../models/index.js";

// Validate terminal information.
const validateTerminalData = (data) => {
  const { name, location, toda_group_id } = data;

  if (typeof name !== "string" || !name.trim()) {
    return "Terminal name is required.";
  }

  if (name.trim().length > 150) {
    return "Terminal name cannot exceed 150 characters.";
  }

  if (typeof location !== "string" || !location.trim()) {
    return "Terminal location is required.";
  }

  if (location.trim().length > 255) {
    return "Terminal location cannot exceed 255 characters.";
  }

  if (
    toda_group_id !== undefined &&
    toda_group_id !== null &&
    toda_group_id !== ""
  ) {
    if (
      !Number.isInteger(Number(toda_group_id)) ||
      Number(toda_group_id) <= 0
    ) {
      return "TODA group ID must be a positive whole number.";
    }
  }

  return null;
};

// Prepare terminal data for database operations.
const getTerminalPayload = (data) => ({
  name: data.name.trim(),
  location: data.location.trim(),
  toda_group_id:
    data.toda_group_id === undefined ||
    data.toda_group_id === null ||
    data.toda_group_id === ""
      ? null
      : Number(data.toda_group_id),
});

// GET /api/terminals
export const getTerminals = async (req, res, next) => {
  try {
    const terminals = await Terminal.findAll({
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: terminals.length,
      terminals,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/terminals/:id
export const getTerminalById = async (req, res, next) => {
  try {
    const terminal = await Terminal.findByPk(req.params.id);

    if (!terminal) {
      return res.status(404).json({
        success: false,
        message: "Terminal not found.",
      });
    }

    return res.status(200).json({
      success: true,
      terminal,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/terminals
export const createTerminal = async (req, res, next) => {
  try {
    const validationError = validateTerminalData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const payload = getTerminalPayload(req.body);

    const terminal = await Terminal.create(payload);

    return res.status(201).json({
      success: true,
      message: "Terminal created successfully.",
      terminal,
    });
  } catch (error) {
    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(400).json({
        success: false,
        message: "Invalid TODA group.",
      });
    }

    next(error);
  }
};

// PUT /api/terminals/:id
export const updateTerminal = async (req, res, next) => {
  try {
    const terminal = await Terminal.findByPk(req.params.id);

    if (!terminal) {
      return res.status(404).json({
        success: false,
        message: "Terminal not found.",
      });
    }

    const updatedData = {
      name: req.body.name ?? terminal.name,
      location: req.body.location ?? terminal.location,
      toda_group_id:
        req.body.toda_group_id === undefined
          ? terminal.toda_group_id
          : req.body.toda_group_id,
    };

    const validationError = validateTerminalData(updatedData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const payload = getTerminalPayload(updatedData);

    await terminal.update(payload);

    return res.status(200).json({
      success: true,
      message: "Terminal updated successfully.",
      terminal,
    });
  } catch (error) {
    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(400).json({
        success: false,
        message: "Invalid TODA group.",
      });
    }

    next(error);
  }
};

// DELETE /api/terminals/:id
export const deleteTerminal = async (req, res, next) => {
  try {
    const terminal = await Terminal.findByPk(req.params.id);

    if (!terminal) {
      return res.status(404).json({
        success: false,
        message: "Terminal not found.",
      });
    }

    // Protect terminals that are referenced by existing records.
    const [vehicleCount, queueCount, dispatchCount] =
      await Promise.all([
        Vehicle.count({
          where: { terminal_id: terminal.id },
        }),
        QueueLog.count({
          where: { terminal_id: terminal.id },
        }),
        Dispatch.count({
          where: { terminal_id: terminal.id },
        }),
      ]);

    if (vehicleCount > 0 || queueCount > 0 || dispatchCount > 0) {
      return res.status(409).json({
        success: false,
        message:
          "This terminal cannot be deleted because it is currently referenced by vehicles, queue records, or dispatch assignments.",
        references: {
          vehicles: vehicleCount,
          queueRecords: queueCount,
          dispatches: dispatchCount,
        },
      });
    }

    await terminal.destroy();

    return res.status(200).json({
      success: true,
      message: "Terminal deleted successfully.",
    });
  } catch (error) {
    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(409).json({
        success: false,
        message:
          "This terminal is still being used by another record and cannot be deleted.",
      });
    }

    next(error);
  }
};
