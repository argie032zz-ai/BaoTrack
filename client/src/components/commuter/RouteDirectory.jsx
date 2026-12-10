
import { useMemo, useState } from "react";
import {
  MapPin,
  Search,
  Clock,
  Route,
  ArrowRight,
  Bus,
  Info,
} from "lucide-react";

export default function RouteDirectory({ routes = [], fares = [] }) {
  const [search, setSearch] = useState("");

  const filteredRoutes = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return routes;

    return routes.filter((route) => {
      const searchableText = [
        route.origin_barangay,
        route.destination_barangay,
        route.operating_hours,
        route.travel_time_min,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [routes, search]);

  const getRouteId = (route) => route?._id ?? route?.id;

  const getFare = (route) => {
    const routeId = getRouteId(route);

    return fares.find((fare) => {
      const fareRouteId =
        typeof fare.route_id === "object"
          ? fare.route_id?._id ?? fare.route_id?.id
          : fare.route_id;

      return String(fareRouteId) === String(routeId);
    });
  };

  const formatCurrency = (amount) => {
    const value = Number(amount);

    if (!Number.isFinite(value)) return "Not available";

    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(value);
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lavender-calm">
            <Route size={23} className="text-text-dark" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-text-dark">
              Route Directory
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Browse available transportation routes.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-gray-50 px-4 py-2">
          <p className="text-xs text-gray-500">Available routes</p>
          <p className="text-lg font-bold text-text-dark">
            {routes.length}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search origin, destination, or operating hours..."
          className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-text-dark focus:ring-2 focus:ring-lavender-calm"
        />
      </div>

      {/* Route list */}
      {filteredRoutes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredRoutes.map((route) => {
            const routeId = getRouteId(route);
            const fare = getFare(route);

            return (
              <article
                key={routeId}
                className="rounded-xl border border-gray-200 p-4 transition hover:border-lavender-calm hover:shadow-sm"
              >
                {/* Route title */}
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-mint-fresh/60">
                      <Bus size={19} className="text-text-dark" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-400">
                        Transportation Route
                      </p>

                      <h3 className="truncate text-sm font-bold text-text-dark">
                        {route.origin_barangay || "Unknown"} →{" "}
                        {route.destination_barangay || "Unknown"}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Origin and destination */}
                <div className="space-y-3 rounded-xl bg-gray-50 p-3">
                  <div className="flex items-center gap-3">
                    <MapPin
                      size={17}
                      className="shrink-0 text-green-600"
                    />

                    <div>
                      <p className="text-xs text-gray-400">Origin</p>
                      <p className="text-sm font-medium text-gray-700">
                        {route.origin_barangay || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="ml-2.5 h-4 border-l border-dashed border-gray-300" />

                  <div className="flex items-center gap-3">
                    <MapPin
                      size={17}
                      className="shrink-0 text-red-500"
                    />

                    <div>
                      <p className="text-xs text-gray-400">Destination</p>
                      <p className="text-sm font-medium text-gray-700">
                        {route.destination_barangay || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Route information */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-gray-100 p-3">
                    <div className="mb-1 flex items-center gap-2 text-gray-400">
                      <Clock size={15} />
                      <span className="text-xs">Travel time</span>
                    </div>

                    <p className="text-sm font-semibold text-gray-700">
                      {route.travel_time_min
                        ? `${route.travel_time_min} min`
                        : "Not specified"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-100 p-3">
                    <div className="mb-1 flex items-center gap-2 text-gray-400">
                      <Clock size={15} />
                      <span className="text-xs">Operating hours</span>
                    </div>

                    <p className="break-words text-sm font-semibold text-gray-700">
                      {route.operating_hours || "Not specified"}
                    </p>
                  </div>
                </div>

                {/* Fare information */}
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-700">
                      Fare Information
                    </p>

                    <span className="text-xs text-gray-400">
                      Per passenger
                    </span>
                  </div>

                  {fare ? (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-lg bg-gray-50 p-2 text-center">
                        <p className="text-xs text-gray-400">Regular</p>
                        <p className="mt-1 text-sm font-bold text-text-dark">
                          {formatCurrency(fare.regular)}
                        </p>
                      </div>

                      <div className="rounded-lg bg-gray-50 p-2 text-center">
                        <p className="text-xs text-gray-400">Student</p>
                        <p className="mt-1 text-sm font-bold text-text-dark">
                          {formatCurrency(fare.student)}
                        </p>
                      </div>

                      <div className="rounded-lg bg-gray-50 p-2 text-center">
                        <p className="text-xs text-gray-400">Senior</p>
                        <p className="mt-1 text-sm font-bold text-text-dark">
                          {formatCurrency(fare.senior)}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
                      <Info size={15} />
                      Fare information is not available.
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 px-4 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <Route size={22} className="text-gray-400" />
          </div>

          <h3 className="font-semibold text-gray-700">
            No routes found
          </h3>

          <p className="mt-1 text-sm text-gray-400">
            {search
              ? "Try searching with another keyword."
              : "There are currently no available routes."}
          </p>

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-3 text-sm font-semibold text-text-dark hover:underline"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="mt-5 flex items-start gap-2 rounded-xl bg-gray-50 p-3">
        <Info size={16} className="mt-0.5 shrink-0 text-gray-400" />

        <p className="text-xs leading-relaxed text-gray-500">
          Route information and fares are based on the records maintained
          in BaoTrack. Contact the appropriate transportation authority
          for official updates.
        </p>
      </div>
    </section>
  );
}
