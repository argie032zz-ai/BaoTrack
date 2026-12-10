import { Fare, Route } from "../models/index.js";

const DEMO_FARES = [
  {
    origin_barangay: "Demo Barangay A",
    destination_barangay: "Demo Barangay B",
    regular: 15.00,
    student: 12.00,
    senior: 12.00,
  },
  {
    origin_barangay: "Demo Barangay C",
    destination_barangay: "Demo Barangay D",
    regular: 20.00,
    student: 16.00,
    senior: 16.00,
  },
];

export async function up() {
  for (const demoFare of DEMO_FARES) {
    const route = await Route.findOne({
      where: {
        origin_barangay: demoFare.origin_barangay,
        destination_barangay: demoFare.destination_barangay,
      },
    });

    if (!route) {
      console.warn(
        `Skipping fare: route ${demoFare.origin_barangay} to ` +
        `${demoFare.destination_barangay} was not found.`
      );

      continue;
    }

    await Fare.findOrCreate({
      where: {
        route_id: route.id,
      },
      defaults: {
        route_id: route.id,
        regular: demoFare.regular,
        student: demoFare.student,
        senior: demoFare.senior,
      },
    });
  }

  console.log("Demo fares seeded successfully.");
}

export async function down() {
  const routeNames = DEMO_FARES.map((fare) => ({
    origin_barangay: fare.origin_barangay,
    destination_barangay: fare.destination_barangay,
  }));

  for (const routeName of routeNames) {
    const route = await Route.findOne({
      where: routeName,
    });

    if (route) {
      await Fare.destroy({
        where: {
          route_id: route.id,
        },
      });
    }
  }

  console.log("Demo fares removed.");
}
