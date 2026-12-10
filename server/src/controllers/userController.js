import bcrypt from "bcryptjs";
import { User, Dispatch, Dispute } from "../models/index.js";

// Remove sensitive information before returning user data.
const formatUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone_number: user.phone_number ?? null,
  role: user.role,
  is_active: user.is_active,
  created_at: user.createdAt,
  updated_at: user.updatedAt,
});

// GET /api/users
// Get all users with optional search and filters.
export const getUsers = async (req, res, next) => {
  try {
    const { search, role, status } = req.query;
    const where = {};

    if (role) {
      const allowedRoles = [
        "admin",
        "commuter",
        "dispatcher",
        "toda",
        "driver",
      ];

      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role filter.",
        });
      }

      where.role = role;
    }

    if (status !== undefined) {
      if (status !== "active" && status !== "inactive") {
        return res.status(400).json({
          success: false,
          message: "Status must be active or inactive.",
        });
      }

      where.is_active = status === "active";
    }

    if (search?.trim()) {
      const { Op } = await import("sequelize");

      where[Op.or] = [
        { name: { [Op.like]: `%${search.trim()}%` } },
        { email: { [Op.like]: `%${search.trim()}%` } },
      ];
    }

    const users = await User.findAll({
      where,
      attributes: { exclude: ["password_hash"] },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: users.length,
      users: users.map(formatUser),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/me
// Get the authenticated user's own profile.
export const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.session.user.id, {
      attributes: { exclude: ["password_hash"] },
    });

    if (!user || !user.is_active) {
      return res.status(404).json({
        success: false,
        message: "User account not found or inactive.",
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/me
// Update the authenticated user's own personal information.
export const updateMyProfile = async (req, res, next) => {
  try {
    const { name, email, phone_number } = req.body;

    if (
      name === undefined &&
      email === undefined &&
      phone_number === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "No information was provided for updating.",
      });
    }

    const user = await User.findByPk(req.session.user.id);

    if (!user || !user.is_active) {
      return res.status(404).json({
        success: false,
        message: "User account not found or inactive.",
      });
    }

    if (name !== undefined) {
      user.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        where: { email: normalizedEmail },
      });

      if (existingUser && existingUser.id !== user.id) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists.",
        });
      }

      user.email = normalizedEmail;
    }

    if (phone_number !== undefined) {
      const normalizedPhone = phone_number?.trim() || null;

      if (normalizedPhone) {
        const existingPhone = await User.findOne({
          where: { phone_number: normalizedPhone },
        });

        if (existingPhone && existingPhone.id !== user.id) {
          return res.status(409).json({
            success: false,
            message: "An account with this phone number already exists.",
          });
        }
      }

      user.phone_number = normalizedPhone;
    }

    await user.save();

    // Keep the current session synchronized with the updated profile.
    req.session.user = {
      ...req.session.user,
      name: user.name,
      email: user.email,
    };

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: formatUser(user),
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "The email or phone number is already in use.",
      });
    }

    next(error);
  }
};

// GET /api/users/:id
// Get one user account.
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password_hash"] },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/users
// Create a new user account.
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
      role,
      is_active: true,
    });

    return res.status(201).json({
      success: true,
      message: "User account created successfully.",
      user: formatUser(user),
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    next(error);
  }
};

// PUT /api/users/:id
// Admin updates user information.
export const updateUser = async (req, res, next) => {
  try {
    const { name, email, role } = req.body;

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    if (name !== undefined) {
      user.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        where: { email: normalizedEmail },
      });

      if (existingUser && existingUser.id !== user.id) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists.",
        });
      }

      user.email = normalizedEmail;
    }

    if (role !== undefined) {
      user.role = role;
    }

    if (
      name === undefined &&
      email === undefined &&
      role === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "No information was provided for updating.",
      });
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User account updated successfully.",
      user: formatUser(user),
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    next(error);
  }
};

// PATCH /api/users/:id/status
// Activate or deactivate an account.
export const updateUserStatus = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    const newStatus = req.body.is_active === true;

    if (
      user.id === req.session.user.id &&
      newStatus === false
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    if (user.role === "admin" && newStatus === false) {
      const activeAdminCount = await User.count({
        where: {
          role: "admin",
          is_active: true,
        },
      });

      if (activeAdminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: "The last active administrator cannot be deactivated.",
        });
      }
    }

    user.is_active = newStatus;
    await user.save();

    return res.status(200).json({
      success: true,
      message: newStatus
        ? "User account activated successfully."
        : "User account deactivated successfully.",
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/:id
// Permanently delete an inactive account.
// This endpoint must be restricted to administrators in userRoutes.js.
export const deleteInactiveUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    if (user.id === req.session.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account.",
      });
    }

    if (user.is_active) {
      return res.status(400).json({
        success: false,
        message: "Only inactive accounts can be permanently deleted.",
      });
    }

    // Preserve dispatch history and dispatcher references.
    const assignedDispatchCount = await Dispatch.count({
      where: { assigned_by: user.id },
    });

    if (assignedDispatchCount > 0) {
      return res.status(409).json({
        success: false,
        message:
          "This account cannot be deleted because it has dispatch records assigned by this user.",
      });
    }

    // Preserve dispute reports and their reporter references.
    const disputeCount = await Dispute.count({
      where: { reported_by: user.id },
    });

    if (disputeCount > 0) {
      return res.status(409).json({
        success: false,
        message:
          "This account cannot be deleted because it has submitted dispute reports.",
      });
    }

    await user.destroy();

    return res.status(200).json({
      success: true,
      message: "Inactive user account permanently deleted.",
    });
  } catch (error) {
    if (
      error.name === "SequelizeForeignKeyConstraintError"
    ) {
      return res.status(409).json({
        success: false,
        message:
          "This account is still referenced by other records and cannot be deleted.",
      });
    }

    next(error);
  }
};
