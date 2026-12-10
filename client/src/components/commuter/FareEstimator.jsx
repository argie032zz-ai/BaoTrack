import { useMemo, useState } from "react";
import {
  Calculator,
  ArrowRight,
  Users,
  Wallet,
  Info,
} from "lucide-react";

const PASSENGER_TYPES = [
  { value: "regular", label: "Regular Passenger" },
  { value: "student", label: "Student" },
  { value: "senior", label: "Senior Citizen" },
];

export default function FareEstimator({
  routes = [],
  fares = [],
}) {
  const [routeId, setRouteId] = useState("");
  const [passengerType, setPassengerType] = useState("regular");

  const selectedRoute = useMemo(
    () =>
      routes.find(
        (route) => String(route._id ?? route.id) === String(routeId)
      ),
    [routes, routeId]
  );

  const selectedFare = useMemo(
    () =>
      fares.find((fare) => {
        const fareRouteId =
          typeof fare.route_id === "object"
            ? fare.route_id?._id ?? fare.route_id?.id
            : fare.route_id;

        return String(fareRouteId) === String(routeId);
      }),
    [fares, routeId]
  );

  const fareAmount = selectedFare
    ? Number(selectedFare[passengerType])
    : null;

  const hasValidFare =
    fareAmount !== null &&
    Number.isFinite(fareAmount) &&
    fareAmount >= 0;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);

  const getRouteName = (route) =>
    `${route.origin_barangay || "Unknown"} → ${
      route.destination_barangay || "Unknown"
    }`;

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mint-fresh">
          <Calculator size={23} className="text-text-dark" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-text-dark">
            Fare Estimator
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Estimate your transportation fare based on your route and
            passenger category.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Route selection */}
        <div>
          <label
            htmlFor="fare-route"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Select Route
          </label>

          <select
            id="fare-route"
            value={routeId}
            onChange={(event) => setRouteId(event.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-text-dark focus:ring-2 focus:ring-lavender-calm"
          >
            <option value="">Choose your destination</option>

            {routes.map((route) => {
              const id = route._id ?? route.id;

              if (!id) return null;

              return (
                <option key={id} value={id}>
                  {getRouteName(route)}
                </option>
              );
            })}
          </select>

          {routes.length === 0 && (
            <p className="mt-2 text-xs text-orange-600">
              No routes are currently available.
            </p>
          )}
        </div>

        {/* Passenger category */}
        <div>
          <label
            htmlFor="passenger-type"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Passenger Category
          </label>

          <div className="relative">
            <Users
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <select
              id="passenger-type"
              value={passengerType}
              onChange={(event) =>
                setPassengerType(event.target.value)
              }
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-text-dark focus:ring-2 focus:ring-lavender-calm"
            >
              {PASSENGER_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected route */}
        {selectedRoute && (
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Selected Journey
            </p>

            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <span className="min-w-0 flex-1 truncate">
                {selectedRoute.origin_barangay || "Unknown"}
              </span>

              <ArrowRight
                size={17}
                className="shrink-0 text-gray-400"
              />

              <span className="min-w-0 flex-1 truncate text-right">
                {selectedRoute.destination_barangay || "Unknown"}
              </span>
            </div>

            {selectedRoute.travel_time_min && (
              <p className="mt-2 text-xs text-gray-500">
                Estimated travel time: {selectedRoute.travel_time_min} minutes
              </p>
            )}
          </div>
        )}

        {/* Fare result */}
        <div className="rounded-2xl border border-lavender-calm bg-lavender-calm/20 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-text-dark">
            <Wallet size={18} />
            Estimated Fare
          </div>

          {routeId && hasValidFare ? (
            <div className="mt-3">
              <p className="text-3xl font-bold text-text-dark">
                {formatCurrency(fareAmount)}
              </p>

              <p className="mt-1 text-xs text-gray-600">
                {PASSENGER_TYPES.find(
                  (type) => type.value === passengerType
                )?.label}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-gray-500">
              {!routeId
                ? "Select a route to view its estimated fare."
                : selectedFare
                  ? "The fare for this passenger category is unavailable."
                  : "No fare information is available for this route."}
            </p>
          )}
        </div>

        {/* Information */}
        <div className="flex items-start gap-2 rounded-xl bg-gray-50 p-3">
          <Info size={17} className="mt-0.5 shrink-0 text-gray-400" />

          <p className="text-xs leading-relaxed text-gray-500">
            This is an estimated fare based on the recorded fare information.
            Actual fares may vary according to applicable regulations and
            official fare adjustments.
          </p>
        </div>
      </div>
    </section>
  );
}
