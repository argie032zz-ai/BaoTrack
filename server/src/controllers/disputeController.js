import {
  Dispute,
  Route,
  User,
} from "../models/index.js";

import cloudinary from "../config/cloudinary.js";
import { config } from "../config/env.js";

const disputeIncludes = [
  {
    model: Route,
    as: "route",
    attributes: [
      "id",
      "origin_barangay",
      "destination_barangay",
      "toda_group_id",
    ],
  },
  {
    model: User,
    as: "reporter",
    attributes: ["id", "name", "email"],
  },
];

// POST /api/disputes
export const createDispute = async (req, res, next) => {
  try {
    const { route_id, description } = req.body;

    const routeId = Number(route_id);

    if (
      !Number.isInteger(routeId) ||
      routeId <= 0 ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid route and dispute description are required.",
      });
    }

    const route = await Route.findByPk(routeId);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found.",
      });
    }

    let photoUrl = null;

    // Upload the dispute photo to Cloudinary.
    if (req.file) {
      const cloudinaryConfigured =
        config.cloudinary.cloudName &&
        config.cloudinary.apiKey &&
        config.cloudinary.apiSecret;

      if (!cloudinaryConfigured) {
        return res.status(503).json({
          success: false,
          message: "Image storage is not configured. Please try again later.",
        });
      }

      const base64Image = req.file.buffer.toString("base64");

      const imageData = `data:${req.file.mimetype};base64,${base64Image}`;

      const uploadedImage = await cloudinary.uploader.upload(imageData, {
        folder: "baotrack/disputes",
        resource_type: "image",
      });

      photoUrl = uploadedImage.secure_url;
    }

    const dispute = await Dispute.create({
      reported_by: req.session.user.id,
      route_id: routeId,
      description: description.trim(),
      photo_url: photoUrl,
      status: "pending",
    });

    const createdDispute = await Dispute.findByPk(dispute.id, {
      include: disputeIncludes,
    });

    return res.status(201).json({
      success: true,
      message: "Dispute submitted successfully.",
      dispute: createdDispute,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/disputes
export const getDisputes = async (req, res, next) => {
  try {
    const disputes = await Dispute.findAll({
      include: disputeIncludes,
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: disputes.length,
      disputes,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/disputes/my-disputes
export const getMyDisputes = async (req, res, next) => {
  try {
    const disputes = await Dispute.findAll({
      where: {
        reported_by: req.session.user.id,
      },
      include: disputeIncludes,
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: disputes.length,
      disputes,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/disputes/:id
export const getDisputeById = async (req, res, next) => {
  try {
    const dispute = await Dispute.findByPk(req.params.id, {
      include: disputeIncludes,
    });

    if (!dispute) {
      return res.status(404).json({
        success: false,
        message: "Dispute not found.",
      });
    }

    const user = req.session.user;
    const isStaff = ["admin", "dispatcher", "toda"].includes(user.role);
    const isOwner =
      Number(dispute.reported_by) === Number(user.id);

    if (!isStaff && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to view this dispute.",
      });
    }

    return res.status(200).json({
      success: true,
      dispute,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/disputes/:id/status
export const updateDisputeStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "resolved",
      "rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid dispute status.",
      });
    }

    const dispute = await Dispute.findByPk(req.params.id);

    if (!dispute) {
      return res.status(404).json({
        success: false,
        message: "Dispute not found.",
      });
    }

    await dispute.update({ status });

    const updatedDispute = await Dispute.findByPk(dispute.id, {
      include: disputeIncludes,
    });

    return res.status(200).json({
      success: true,
      message: "Dispute status updated successfully.",
      dispute: updatedDispute,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/disputes/:id
export const deleteDispute = async (req, res, next) => {
  try {
    const dispute = await Dispute.findByPk(req.params.id);

    if (!dispute) {
      return res.status(404).json({
        success: false,
        message: "Dispute not found.",
      });
    }

    await dispute.destroy();

    return res.status(200).json({
      success: true,
      message: "Dispute deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
