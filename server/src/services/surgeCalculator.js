/**
 * Calculate a congestion multiplier.
 *
 * Threshold entries must be sorted from lowest to highest.
 * Each entry contains:
 * - maxPassengersPerUnit: maximum ratio for this tier
 * - multiplier: multiplier for this tier
 *
 * Example thresholds:
 * [
 *   { maxPassengersPerUnit: 5, multiplier: 1 },
 *   { maxPassengersPerUnit: 10, multiplier: 1.1 },
 *   { maxPassengersPerUnit: Infinity, multiplier: 1.2 },
 * ]
 */
export const calculateSurgeMultiplier = ({
  passengerCount,
  unitCount,
  thresholds = [],
}) => {
  if (
    !Number.isInteger(passengerCount) ||
    passengerCount < 0
  ) {
    throw new Error(
      "Passenger count must be a non-negative integer."
    );
  }

  if (!Number.isInteger(unitCount) || unitCount <= 0) {
    throw new Error(
      "Unit count must be a positive integer."
    );
  }

  if (!Array.isArray(thresholds)) {
    throw new Error("Thresholds must be an array.");
  }

  if (thresholds.length === 0) {
    return 1;
  }

  let previousLimit = -Infinity;

  for (const threshold of thresholds) {
    if (
      !threshold ||
      typeof threshold.maxPassengersPerUnit !== "number" ||
      Number.isNaN(threshold.maxPassengersPerUnit) ||
      threshold.maxPassengersPerUnit <= previousLimit ||
      !Number.isFinite(threshold.multiplier) ||
      threshold.multiplier < 1
    ) {
      throw new Error("Invalid surge threshold configuration.");
    }

    previousLimit = threshold.maxPassengersPerUnit;
  }

  const ratio = passengerCount / unitCount;

  const matchedThreshold = thresholds.find(
    (threshold) => ratio <= threshold.maxPassengersPerUnit
  );

  if (!matchedThreshold) {
    throw new Error(
      "No surge threshold covers the current passenger-to-unit ratio."
    );
  }

  return matchedThreshold.multiplier;
};

/**
 * Apply a multiplier to a base fare.
 *
 * This is a calculation only. It does not update the database.
 */
export const calculateSurgedFare = (baseFare, multiplier = 1) => {
  const fare = Number(baseFare);

  if (!Number.isFinite(fare) || fare < 0) {
    throw new Error("Base fare must be a valid non-negative amount.");
  }

  if (
    !Number.isFinite(multiplier) ||
    multiplier < 1
  ) {
    throw new Error("Multiplier must be a valid number of at least 1.");
  }

  return Number((fare * multiplier).toFixed(2));
};
