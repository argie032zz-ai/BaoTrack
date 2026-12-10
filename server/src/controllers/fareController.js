
import Fare from "../models/Fare.js";
import Route from "../models/Route.js";

const validateFareAmounts = (data) => {
  const fields = ["regular", "student", "senior"];

  for (const field of fields) {
    if (
      data[field] === undefined ||
      data[field] === null ||
      data[field] === "" ||
      !Number.isFinite(Number(data[field])) ||
      Number(data[field]) < 0 ||
      Number(data[field]) > 100000
    ) {
      return `${field} must be a valid amount between 0 and 100000.`;
    }
  }

  return null;
};

// POST /api/fares
export const createFare = async (req, res, next) => {
  try {
    const { route_id, regular, student, senior } = req.body;

    if (
      !Number.isInteger(Number(route_id)) ||
      Number(route_id) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid route is required.",
      });
    }

    const validationError = validateFareAmounts({
      regular,
      student,
      senior,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const route = await Route.findByPk(Number(route_id));

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found.",
      });
    }

    const existingFare = await Fare.findOne({
      where: {
        route_id: Number(route_id),
      },
    });

    if (existingFare) {
      return res.status(409).json({
        success: false,
        message: "A fare record already exists for this route.",
      });
    }

    const fare = await Fare.create({
      route_id: Number(route_id),
      regular: Number(regular),
      student: Number(student),
      senior: Number(senior),
    });

    return res.status(201).json({
      success: true,
      message: "Fare created successfully.",
      fare,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/fares
export const getFares = async (req, res, next) => {
  try {
    const fares = await Fare.findAll({
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: fares.length,
      fares,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/fares/:id
export const getFareById = async (req, res, next) => {
  try {
    const fare = await Fare.findByPk(req.params.id);

    if (!fare) {
      return res.status(404).json({
        success: false,
        message: "Fare record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      fare,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/fares/:id
export const updateFare = async (req, res, next) => {
  try {
    const { regular, student, senior } = req.body;

    const fare = await Fare.findByPk(req.params.id);

    if (!fare) {
      return res.status(404).json({
        success: false,
        message: "Fare record not found.",
      });
    }

    const validationError = validateFareAmounts({
      regular,
      student,
      senior,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    await fare.update({
      regular: Number(regular),
      student: Number(student),
      senior: Number(senior),
    });

    return res.status(200).json({
      success: true,
      message: "Fare updated successfully.",
      fare,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/fares/:id
export const deleteFare = async (req, res, next) => {
  try {
    const fare = await Fare.findByPk(req.params.id);

    if (!fare) {
      return res.status(404).json({
        success: false,
        message: "Fare record not found.",
      });
    }

    await fare.destroy();

    return res.status(200).json({
      success: true,
      message: "Fare deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
