import bcrypt from "bcryptjs";
import { User } from "../models/index.js";

const seedAdmin = async () => {
  try {
    const name = process.env.ADMIN_USERNAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    // Validate admin environment variables.
    if (!name || !email || !password) {
      throw new Error(
        "ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required."
      );
    }

    // Check whether the configured admin email already exists.
    const existingUser = await User.findOne({
      where: { email },
    });

    if (existingUser) {
      if (existingUser.role !== "admin") {
        throw new Error(
          `The configured admin email ${email} already belongs to a non-admin account.`
        );
      }

      console.log("Initial admin account already exists.");
      return existingUser;
    }

    // Hash the admin password before saving it.
    const passwordHash = await bcrypt.hash(password, 12);

    // Create the initial administrator.
    const admin = await User.create({
      name,
      email,
      password_hash: passwordHash,
      role: "admin",
    });

    console.log("--------------------------------");
    console.log("Initial admin account created.");
    console.log(`Admin name: ${admin.name}`);
    console.log(`Admin email: ${admin.email}`);
    console.log("Admin role: admin");
    console.log("--------------------------------");

    return admin;
  } catch (error) {
    console.error("Admin seeding failed:", error.message);
    throw error;
  }
};

export default seedAdmin;
