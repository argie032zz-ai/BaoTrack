import Fare from "../models/Fare.js";

const VALID_PASSENGER_TYPES = ["regular", "student", "senior"];

/**
 * Get the fare for a route and passenger type.
 *
 * @param {number|string} routeId
 * @param {"regular"|"student"|"senior"} passengerType
 * @returns {Promise<number>}
 */
export const calculateFare = async (routeId, passengerType = "regular") => {
  const id = Number(routeId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("A valid route ID is required.");
  }

  if (!VALID_PASSENGER_TYPES.includes(passengerType)) {
    throw new Error(
      "Passenger type must be regular, student, or senior."
    );
  }

  const fare = await Fare.findOne({
    where: { route_id: id },
  });

  if (!fare) {
    throw new Error("Fare not found for this route.");
  }

  const amount = Number(fare[passengerType]);

  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("The stored fare amount is invalid.");
  }

  return Number(amount.toFixed(2));
};

/**
 * Return all fare categories for a route.
 *
 * @param {number|string} routeId
 * @returns {Promise<object>}
 */
export const getFareBreakdown = async (routeId) => {
  const id = Number(routeId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("A valid route ID is required.");
  }

  const fare = await Fare.findOne({
    where: { route_id: id },
  });

  if (!fare) {
    throw new Error("Fare not found for this route.");
  }

  return {
    route_id: fare.route_id,
    regular: Number(fare.regular),
    student: Number(fare.student),
    senior: Number(fare.senior),
  };
};
