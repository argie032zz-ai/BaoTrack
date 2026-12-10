import {
  Permit,
  Vehicle,
  Route,
  Terminal,
  QueueLog,
} from "../models/index.js";

const DEMO_PERMITS = [
  {
    plate_number: "DEMO-TRI-001",
    franchise_no: "DEMO-FRANCHISE-001",
    expiryDays: 365,
  },
  {
    plate_number: "DEMO-TRI-002",
    franchise_no: "DEMO-FRANCHISE-002",
    expiryDays: 180,
  },
];

const DEMO_QUEUE_DATA = [
  {
    origin_barangay: "Demo Barangay A",
    destination_barangay: "Demo Barangay B",
    terminalName: "Demo Terminal - North",
    passenger_count: 12,
    unit_count: 4,
  },
  {
    origin_barangay: "Demo Barangay C",
    destination_barangay: "Demo Barangay D",
    terminalName: "Demo Terminal - South",
    passenger_count: 18,
    unit_count: 6,
  },
];

const getDate = (daysFromToday = 0) => {
  const date = new Date();

  date.setUTCDate(date.getUTCDate() + daysFromToday);

  return date.toISOString().slice(0, 10);
};

const getTodayAtMidnight = () => {
  const date = new Date();

  date.setUTCHours(0, 0, 0, 0);

  return date;
};

export async function up() {
  // Seed permits.
  for (const permitData of DEMO_PERMITS) {
    const vehicle = await Vehicle.findOne({
      where: {
        plate_number: permitData.plate_number,
      },
    });

    if (!vehicle) {
      console.warn(
        `Skipping permit ${permitData.franchise_no}: vehicle not found.`
      );
      continue;
    }

    await Permit.findOrCreate({
      where: {
        franchise_no: permitData.franchise_no,
      },
      defaults: {
        vehicle_id: vehicle.id,
        franchise_no: permitData.franchise_no,
        issue_date: getDate(-30),
        expiry_date: getDate(permitData.expiryDays),
        status: "active",
      },
    });
  }

  // Seed queue records.
  for (const queueData of DEMO_QUEUE_DATA) {
    const [route, terminal] = await Promise.all([
      Route.findOne({
        where: {
          origin_barangay: queueData.origin_barangay,
          destination_barangay: queueData.destination_barangay,
        },
      }),
      Terminal.findOne({
        where: {
          name: queueData.terminalName,
        },
      }),
    ]);

    if (!route || !terminal) {
      console.warn(
        `Skipping demo queue record for ${queueData.origin_barangay}: ` +
        "route or terminal not found."
      );
      continue;
    }

    const loggedAt = getTodayAtMidnight();

    await QueueLog.findOrCreate({
      where: {
        route_id: route.id,
        terminal_id: terminal.id,
        logged_at: loggedAt,
      },
      defaults: {
        route_id: route.id,
        terminal_id: terminal.id,
        passenger_count: queueData.passenger_count,
        unit_count: queueData.unit_count,
        logged_at: loggedAt,
      },
    });
  }

  console.log("Demo permits and queue records seeded successfully.");
}

export async function down() {
  for (const permit of DEMO_PERMITS) {
    await Permit.destroy({
      where: {
        franchise_no: permit.franchise_no,
      },
    });
  }

  for (const queueData of DEMO_QUEUE_DATA) {
    const [route, terminal] = await Promise.all([
      Route.findOne({
        where: {
          origin_barangay: queueData.origin_barangay,
          destination_barangay: queueData.destination_barangay,
        },
      }),
      Terminal.findOne({
        where: {
          name: queueData.terminalName,
        },
      }),
    ]);

    if (route && terminal) {
      await QueueLog.destroy({
        where: {
          route_id: route.id,
          terminal_id: terminal.id,
          passenger_count: queueData.passenger_count,
          unit_count: queueData.unit_count,
        },
      });
    }
  }

  console.log("Demo permits and queue records removed.");
}
