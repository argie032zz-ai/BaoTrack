import { Terminal, Route } from "../models/index.js";

const DEMO_TERMINALS = [
  {
    name: "Demo Terminal - North",
    location: "Demo Location North",
    toda_group_id: 1,
  },
  {
    name: "Demo Terminal - South",
    location: "Demo Location South",
    toda_group_id: 2,
  },
];

const DEMO_ROUTES = [
  {
    origin_barangay: "Demo Barangay A",
    destination_barangay: "Demo Barangay B",
    toda_group_id: 1,
    travel_time_min: 15,
    operating_hours: "6:00 AM - 6:00 PM",
  },
  {
    origin_barangay: "Demo Barangay C",
    destination_barangay: "Demo Barangay D",
    toda_group_id: 2,
    travel_time_min: 20,
    operating_hours: "6:00 AM - 7:00 PM",
  },
];

export async function up() {
  for (const terminal of DEMO_TERMINALS) {
    await Terminal.findOrCreate({
      where: {
        name: terminal.name,
      },
      defaults: terminal,
    });
  }

  for (const route of DEMO_ROUTES) {
    await Route.findOrCreate({
      where: {
        origin_barangay: route.origin_barangay,
        destination_barangay: route.destination_barangay,
        toda_group_id: route.toda_group_id,
      },
      defaults: route,
    });
  }

  console.log("Demo terminals and routes seeded successfully.");
}

export async function down() {
  // Remove the demo routes first because other tables reference them.
  for (const route of DEMO_ROUTES) {
    await Route.destroy({
      where: {
        origin_barangay: route.origin_barangay,
        destination_barangay: route.destination_barangay,
        toda_group_id: route.toda_group_id,
      },
    });
  }

  for (const terminal of DEMO_TERMINALS) {
    await Terminal.destroy({
      where: {
        name: terminal.name,
      },
    });
  }

  console.log("Demo terminals and routes removed.");
}
