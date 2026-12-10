
import Route from "../models/Route.js";

const validateRouteData = (data) => {
  const {
    origin_barangay,
    destination_barangay,
    travel_time_min,
    operating_hours,
  } = data;

  if (
    typeof origin_barangay !== "string" ||
    !origin_barangay.trim()
  ) {
    return "Origin barangay is required.";
  }

  if (
    typeof destination_barangay !== "string" ||
    !destination_barangay.trim()
  ) {
    return "Destination barangay is required.";
  }

  if (
    !Number.isInteger(Number(travel_time_min)) ||
    Number(travel_time_min) <= 0
  ) {
    return "Travel time must be a positive whole number.";
  }

  if (
    typeof operating_hours !== "string" ||
    !operating_hours.trim()
  ) {
    return "Operating hours are required.";
  }

  return null;
};

// POST /api/routes
export const createRoute = async (req, res, next) => {
  try {
    const {
      origin_barangay,
      destination_barangay,
      toda_group_id,
      travel_time_min,
      operating_hours,
    } = req.body;

    const validationError = validateRouteData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const route = await Route.create({
      origin_barangay: origin_barangay.trim(),
      destination_barangay: destination_barangay.trim(),
      toda_group_id: toda_group_id || null,
      travel_time_min: Number(travel_time_min),
      operating_hours: operating_hours.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Route created successfully.",
      route,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/routes
export const getRoutes = async (req, res, next) => {
  try {
    const routes = await Route.findAll({
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: routes.length,
      routes,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/routes/:id
export const getRouteById = async (req, res, next) => {
  try {
    const route = await Route.findByPk(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found.",
      });
    }

    return res.status(200).json({
      success: true,
      route,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/routes/:id
export const updateRoute = async (req, res, next) => {
  try {
    const route = await Route.findByPk(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found.",
      });
    }

    const updatedData = {
      origin_barangay:
        req.body.origin_barangay ?? route.origin_barangay,
      destination_barangay:
        req.body.destination_barangay ?? route.destination_barangay,
      toda_group_id:
        req.body.toda_group_id ?? route.toda_group_id,
      travel_time_min:
        req.body.travel_time_min ?? route.travel_time_min,
      operating_hours:
        req.body.operating_hours ?? route.operating_hours,
    };

    const validationError = validateRouteData(updatedData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    await route.update({
      ...updatedData,
      origin_barangay: updatedData.origin_barangay.trim(),
      destination_barangay: updatedData.destination_barangay.trim(),
      toda_group_id: updatedData.toda_group_id || null,
      travel_time_min: Number(updatedData.travel_time_min),
      operating_hours: updatedData.operating_hours.trim(),
    });

    return res.status(200).json({
      success: true,
      message: "Route updated successfully.",
      route,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/routes/:id
export const deleteRoute = async (req, res, next) => {
  try {
    const route = await Route.findByPk(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found.",
      });
    }

    await route.destroy();

    return res.status(200).json({
      success: true,
      message: "Route deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
