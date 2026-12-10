import bcrypt from "bcryptjs";

import {
  User,
  Vehicle,
  Terminal,
} from "../models/index.js";

const DEMO_USERS = [
  {
    emailVariable: "SEED_ADMIN_EMAIL",
    passwordVariable: "SEED_ADMIN_PASSWORD",
    name: "Demo Administrator",
    role: "admin",
  },
  {
    emailVariable: "SEED_COMMUTER_EMAIL",
    passwordVariable: "SEED_COMMUTER_PASSWORD",
    name: "Demo Commuter",
    role: "commuter",
  },
  {
    emailVariable: "SEED_DISPATCHER_EMAIL",
    passwordVariable: "SEED_DISPATCHER_PASSWORD",
    name: "Demo Dispatcher",
    role: "dispatcher",
  },
  {
    emailVariable: "SEED_TODA_EMAIL",
    passwordVariable: "SEED_TODA_PASSWORD",
    name: "Demo TODA User",
    role: "toda",
  },
];

const DEMO_VEHICLES = [
  {
    plate_number: "DEMO-TRI-001",
    driver_name: "Demo Driver One",
    toda_group_id: 1,
    terminalName: "Demo Terminal - North",
  },
  {
    plate_number: "DEMO-TRI-002",
    driver_name: "Demo Driver Two",
    toda_group_id: 2,
    terminalName: "Demo Terminal - South",
  },
];

export async function up() {
  // Create demo users only when both credentials are provided.
  for (const userData of DEMO_USERS) {
    const email = process.env[userData.emailVariable]?.trim().toLowerCase();
    const password = process.env[userData.passwordVariable];

    if (!email && !password) {
      console.log(
        `Skipping ${userData.role} account: credentials not configured.`
      );
      continue;
    }

    if (!email || !password) {
      throw new Error(
        `Both ${userData.emailVariable} and ` +
        `${userData.passwordVariable} must be configured.`
      );
    }

    if (password.length < 12) {
      throw new Error(
        `${userData.passwordVariable} must contain at least 12 characters.`
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await User.findOrCreate({
      where: {
        email,
      },
      defaults: {
        name: userData.name,
        email,
        password_hash: passwordHash,
        role: userData.role,
      },
    });
  }

  // Create demo vehicles.
  for (const vehicleData of DEMO_VEHICLES) {
    const terminal = await Terminal.findOne({
      where: {
        name: vehicleData.terminalName,
      },
    });

    if (!terminal) {
      console.warn(
        `Skipping vehicle ${vehicleData.plate_number}: ` +
        "its demo terminal was not found."
      );
      continue;
    }

    await Vehicle.findOrCreate({
      where: {
        plate_number: vehicleData.plate_number,
      },
      defaults: {
        plate_number: vehicleData.plate_number,
        driver_name: vehicleData.driver_name,
        toda_group_id: vehicleData.toda_group_id,
        terminal_id: terminal.id,
      },
    });
  }

  console.log("Demo users and vehicles seeded successfully.");
}

export async function down() {
  // Remove demo vehicles.
  for (const vehicle of DEMO_VEHICLES) {
    await Vehicle.destroy({
      where: {
        plate_number: vehicle.plate_number,
      },
    });
  }

  // Remove only users created for this demo.
  for (const userData of DEMO_USERS) {
    const email = process.env[userData.emailVariable]
      ?.trim()
      .toLowerCase();

    if (!email) continue;

    await User.destroy({
      where: {
        email,
        name: userData.name,
        role: userData.role,
      },
    });
  }

  console.log("Demo users and vehicles removed.");
}
