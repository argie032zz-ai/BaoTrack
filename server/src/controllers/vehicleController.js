import {
  User,
  Vehicle,
  Terminal,
} from "../models/index.js";

const vehicleIncludes = [
  {
    model: User,
    as: "driver",
    attributes: ["id", "name", "email", "role"],
  },
  {
    model: Terminal,
    as: "terminal",
    attributes: ["id", "name", "location"],
  },
];

const validateVehicleData = (data) => {
  const {
    plate_number,
    driver_name,
    driver_user_id,
    terminal_id,
    toda_group_id,
  } = data;

  if (
    typeof plate_number !== "string" ||
    !plate_number.trim()
  ) {
    return "Plate number is required.";
  }

  if (plate_number.trim().length > 30) {
    return "Plate number cannot exceed 30 characters.";
  }

  if (
    typeof driver_name !== "string" ||
    !driver_name.trim()
  ) {
    return "Driver name is required.";
  }

  if (driver_name.trim().length > 150) {
    return "Driver name cannot exceed 150 characters.";
  }

  if (
    driver_user_id !== undefined &&
    driver_user_id !== null &&
    driver_user_id !== ""
  ) {
    if (
      !Number.isInteger(Number(driver_user_id)) ||
      Number(driver_user_id) <= 0
    ) {
      return "Invalid driver account.";
    }
  }

  if (
    terminal_id !== undefined &&
    terminal_id !== null &&
    terminal_id !== ""
  ) {
    if (
      !Number.isInteger(Number(terminal_id)) ||
      Number(terminal_id) <= 0
    ) {
      return "Invalid terminal.";
    }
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
      return "Invalid TODA group.";
    }
  }

  return null;
};

const getVehiclePayload = (data) => ({
  plate_number: data.plate_number.trim(),
  driver_name: data.driver_name.trim(),
  driver_user_id:
    data.driver_user_id === undefined ||
    data.driver_user_id === ""
      ? null
      : data.driver_user_id === null
        ? null
        : Number(data.driver_user_id),
  terminal_id:
    data.terminal_id === undefined ||
    data.terminal_id === ""
      ? null
      : data.terminal_id === null
        ? null
        : Number(data.terminal_id),
  toda_group_id:
    data.toda_group_id === undefined ||
    data.toda_group_id === ""
      ? null
      : data.toda_group_id === null
        ? null
        : Number(data.toda_group_id),
});

// GET /api/vehicles
export const getVehicles = async (req, res, next) => {
  try {
    const where =
      req.session.user.role === "driver"
        ? { driver_user_id: req.session.user.id }
        : {};

    const vehicles = await Vehicle.findAll({
      where,
      include: vehicleIncludes,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: vehicles.length,
      vehicles,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/vehicles/:id
export const getVehicleById = async (req, res, next) => {
  try {
    const where =
      req.session.user.role === "driver"
        ? {
            id: req.params.id,
            driver_user_id: req.session.user.id,
          }
        : { id: req.params.id };

    const vehicle = await Vehicle.findOne({
      where,
      include: vehicleIncludes,
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    return res.status(200).json({
      success: true,
      vehicle,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/vehicles
export const createVehicle = async (req, res, next) => {
  try {
    const validationError = validateVehicleData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const payload = getVehiclePayload(req.body);

    if (payload.driver_user_id !== null) {
      const driver = await User.findByPk(
        payload.driver_user_id
      );

      if (!driver || driver.role !== "driver") {
        return res.status(400).json({
          success: false,
          message: "Select a valid driver account.",
        });
      }

      if (!driver.is_active) {
        return res.status(400).json({
          success: false,
          message: "Cannot assign an inactive driver account.",
        });
      }

      payload.driver_name = driver.name;
    }

    if (payload.terminal_id !== null) {
      const terminal = await Terminal.findByPk(
        payload.terminal_id
      );

      if (!terminal) {
        return res.status(404).json({
          success: false,
          message: "Terminal not found.",
        });
      }
    }

    const vehicle = await Vehicle.create(payload);

    const createdVehicle = await Vehicle.findByPk(
      vehicle.id,
      { include: vehicleIncludes }
    );

    return res.status(201).json({
      success: true,
      message: "Vehicle registered successfully.",
      vehicle: createdVehicle,
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Plate number or driver account is already assigned.",
      });
    }

    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(400).json({
        success: false,
        message: "Invalid driver account or terminal.",
      });
    }

    next(error);
  }
};

// PUT /api/vehicles/:id
export const updateVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findByPk(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    const updatedData = {
      plate_number:
        req.body.plate_number ?? vehicle.plate_number,
      driver_name:
        req.body.driver_name ?? vehicle.driver_name,
      driver_user_id:
        req.body.driver_user_id === undefined
          ? vehicle.driver_user_id
          : req.body.driver_user_id,
      terminal_id:
        req.body.terminal_id === undefined
          ? vehicle.terminal_id
          : req.body.terminal_id,
      toda_group_id:
        req.body.toda_group_id === undefined
          ? vehicle.toda_group_id
          : req.body.toda_group_id,
    };

    const validationError = validateVehicleData(updatedData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const payload = getVehiclePayload(updatedData);

    if (payload.driver_user_id !== null) {
      const driver = await User.findByPk(
        payload.driver_user_id
      );

      if (!driver || driver.role !== "driver") {
        return res.status(400).json({
          success: false,
          message: "Select a valid driver account.",
        });
      }

      if (!driver.is_active) {
        return res.status(400).json({
          success: false,
          message: "Cannot assign an inactive driver account.",
        });
      }

      payload.driver_name = driver.name;
    }

    if (payload.terminal_id !== null) {
      const terminal = await Terminal.findByPk(
        payload.terminal_id
      );

      if (!terminal) {
        return res.status(404).json({
          success: false,
          message: "Terminal not found.",
        });
      }
    }

    await vehicle.update(payload);

    const updatedVehicle = await Vehicle.findByPk(
      vehicle.id,
      { include: vehicleIncludes }
    );

    return res.status(200).json({
      success: true,
      message: "Vehicle updated successfully.",
      vehicle: updatedVehicle,
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Plate number or driver account is already assigned.",
      });
    }

    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(400).json({
        success: false,
        message: "Invalid driver account or terminal.",
      });
    }

    next(error);
  }
};

// DELETE /api/vehicles/:id
export const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findByPk(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    await vehicle.destroy();

    return res.status(200).json({
      success: true,
      message: "Vehicle deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
