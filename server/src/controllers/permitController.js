import {
  Permit,
  Vehicle,
} from "../models/index.js";

const vehicleInclude = {
  model: Vehicle,
  as: "vehicle",
  attributes: [
    "id",
    "plate_number",
    "driver_name",
    "toda_group_id",
    "terminal_id",
  ],
};

const validatePermitData = (data) => {
  const {
    vehicle_id,
    franchise_no,
    issue_date,
    expiry_date,
    status,
  } = data;

  if (
    !Number.isInteger(Number(vehicle_id)) ||
    Number(vehicle_id) <= 0
  ) {
    return "A valid vehicle is required.";
  }

  if (
    typeof franchise_no !== "string" ||
    !franchise_no.trim()
  ) {
    return "Franchise number is required.";
  }

  const issue = new Date(issue_date);
  const expiry = new Date(expiry_date);

  if (
    !issue_date ||
    !expiry_date ||
    Number.isNaN(issue.getTime()) ||
    Number.isNaN(expiry.getTime())
  ) {
    return "Valid issue and expiry dates are required.";
  }

  if (expiry < issue) {
    return "Expiry date cannot be earlier than issue date.";
  }

  const allowedStatuses = [
    "active",
    "expired",
    "suspended",
  ];

  if (
    status !== undefined &&
    !allowedStatuses.includes(status)
  ) {
    return "Invalid permit status.";
  }

  return null;
};

// POST /api/permits
export const createPermit = async (req, res, next) => {
  try {
    const {
      vehicle_id,
      franchise_no,
      issue_date,
      expiry_date,
      status,
    } = req.body;

    const validationError = validatePermitData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const vehicle = await Vehicle.findByPk(Number(vehicle_id));

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    const permit = await Permit.create({
      vehicle_id: Number(vehicle_id),
      franchise_no: franchise_no.trim(),
      issue_date,
      expiry_date,
      ...(status ? { status } : {}),
    });

    const createdPermit = await Permit.findByPk(permit.id, {
      include: [vehicleInclude],
    });

    return res.status(201).json({
      success: true,
      message: "Permit created successfully.",
      permit: createdPermit,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/permits
export const getPermits = async (req, res, next) => {
  try {
    const permits = await Permit.findAll({
      include: [vehicleInclude],
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: permits.length,
      permits,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/permits/:id
export const getPermitById = async (req, res, next) => {
  try {
    const permit = await Permit.findByPk(req.params.id, {
      include: [vehicleInclude],
    });

    if (!permit) {
      return res.status(404).json({
        success: false,
        message: "Permit not found.",
      });
    }

    return res.status(200).json({
      success: true,
      permit,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/permits/:id
export const updatePermit = async (req, res, next) => {
  try {
    const permit = await Permit.findByPk(req.params.id);

    if (!permit) {
      return res.status(404).json({
        success: false,
        message: "Permit not found.",
      });
    }

    const updatedData = {
      vehicle_id: req.body.vehicle_id ?? permit.vehicle_id,
      franchise_no: req.body.franchise_no ?? permit.franchise_no,
      issue_date: req.body.issue_date ?? permit.issue_date,
      expiry_date: req.body.expiry_date ?? permit.expiry_date,
      status: req.body.status ?? permit.status,
    };

    const validationError = validatePermitData(updatedData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const vehicle = await Vehicle.findByPk(
      Number(updatedData.vehicle_id)
    );

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found.",
      });
    }

    await permit.update({
      ...updatedData,
      vehicle_id: Number(updatedData.vehicle_id),
      franchise_no: updatedData.franchise_no.trim(),
    });

    const updatedPermit = await Permit.findByPk(permit.id, {
      include: [vehicleInclude],
    });

    return res.status(200).json({
      success: true,
      message: "Permit updated successfully.",
      permit: updatedPermit,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/permits/:id
export const deletePermit = async (req, res, next) => {
  try {
    const permit = await Permit.findByPk(req.params.id);

    if (!permit) {
      return res.status(404).json({
        success: false,
        message: "Permit not found.",
      });
    }

    await permit.destroy();

    return res.status(200).json({
      success: true,
      message: "Permit deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
