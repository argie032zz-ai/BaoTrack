import {
  Dispute,
  User,
  Route,
} from "../models/index.js";

const DEMO_DISPUTE = {
  description:
    "DEMO DATA: Sample report about a vehicle route and service issue.",
  status: "pending",
};

export async function up() {
  const commuterEmail = process.env.SEED_COMMUTER_EMAIL
    ?.trim()
    .toLowerCase();

  if (!commuterEmail) {
    console.warn(
      "Skipping demo dispute: SEED_COMMUTER_EMAIL is not configured."
    );
    return;
  }

  const commuter = await User.findOne({
    where: {
      email: commuterEmail,
      role: "commuter",
    },
  });

  if (!commuter) {
    console.warn(
      "Skipping demo dispute: demo commuter account was not found."
    );
    return;
  }

  const route = await Route.findOne({
    where: {
      origin_barangay: "Demo Barangay A",
      destination_barangay: "Demo Barangay B",
    },
  });

  if (!route) {
    console.warn(
      "Skipping demo dispute: demo route was not found."
    );
    return;
  }

  await Dispute.findOrCreate({
    where: {
      reported_by: commuter.id,
      route_id: route.id,
      description: DEMO_DISPUTE.description,
    },
    defaults: {
      reported_by: commuter.id,
      route_id: route.id,
      description: DEMO_DISPUTE.description,
      photo_url: null,
      status: DEMO_DISPUTE.status,
    },
  });

  console.log("Demo dispute seeded successfully.");
}

export async function down() {
  const commuterEmail = process.env.SEED_COMMUTER_EMAIL
    ?.trim()
    .toLowerCase();

  if (!commuterEmail) return;

  const commuter = await User.findOne({
    where: {
      email: commuterEmail,
      role: "commuter",
    },
  });

  if (!commuter) return;

  await Dispute.destroy({
    where: {
      reported_by: commuter.id,
      description: DEMO_DISPUTE.description,
    },
  });

  console.log("Demo dispute removed.");
}
