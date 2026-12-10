import { useMemo, useState } from "react";
import {
  Users,
  Bus,
  Clock,
  Search,
  RefreshCw,
  ClipboardList,
  MapPin,
} from "lucide-react";

export default function QueueTracker({
  queueLogs = [],
  routes = [],
  loading = false,
  onRefresh,
}) {
  const [search, setSearch] = useState("");

  // Get an ID whether the value is an ID or a populated object.
  const getId = (value) => {
    if (value && typeof value === "object") {
      return value.id ?? value._id ?? "";
    }

    return value ?? "";
  };

  // Resolve the route from a populated association or routes array.
  const getRoute = (queue) => {
    if (queue.route && typeof queue.route === "object") {
      return queue.route;
    }

    if (queue.route_id && typeof queue.route_id === "object") {
      return queue.route_id;
    }

    const routeId = getId(queue.route_id);

    return routes.find(
      (route) => String(getId(route)) === String(routeId)
    );
  };

  const getRouteName = (queue) => {
    const route = getRoute(queue);

    if (!route) return "Unknown route";

    const origin = route.origin_barangay || "Unknown";
    const destination = route.destination_barangay || "Unknown";

    return `${origin} → ${destination}`;
  };

  // Resolve the terminal name from the available queue data.
  const getTerminalName = (queue) => {
    if (queue.terminal?.name) {
      return queue.terminal.name;
    }

    if (
      queue.terminal_id &&
      typeof queue.terminal_id === "object"
    ) {
      return queue.terminal_id.name || "Unknown terminal";
    }

    const terminalId = getId(queue.terminal_id);

    return (
      queue.terminal_name ||
      `Terminal #${terminalId || "Unknown"}`
    );
  };

  const getRecordedDate = (queue) => {
    const date =
      queue.logged_at ||
      queue.created_at ||
      queue.createdAt;

    if (!date) return null;

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? null
      : parsedDate;
  };

  const formatDate = (queue) => {
    const date = getRecordedDate(queue);

    if (!date) return "Unknown date";

    return date.toLocaleString("en-PH", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Sort queue records from newest to oldest.
  const sortedLogs = useMemo(() => {
    return [...queueLogs].sort((a, b) => {
      const dateA = getRecordedDate(a)?.getTime() || 0;
      const dateB = getRecordedDate(b)?.getTime() || 0;

      return dateB - dateA;
    });
  }, [queueLogs]);

  // Search queue records.
  const filteredLogs = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return sortedLogs;

    return sortedLogs.filter((queue) => {
      const searchableText = [
        getRouteName(queue),
        getTerminalName(queue),
        getId(queue.route_id),
        getId(queue.terminal_id),
        queue.passenger_count,
        queue.unit_count,
        formatDate(queue),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [sortedLogs, search, routes]);

  // Calculate totals.
  const totalPassengers = queueLogs.reduce(
    (total, queue) =>
      total + (Number(queue.passenger_count) || 0),
    0
  );

  const totalUnits = queueLogs.reduce(
    (total, queue) =>
      total + (Number(queue.unit_count) || 0),
    0
  );

  const latestLog = sortedLogs[0] || null;

  const summaryCards = [
    {
      label: "Total Records",
      value: queueLogs.length,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Total Passengers",
      value: totalPassengers.toLocaleString(),
      icon: Users,
      color: "bg-green-100 text-green-600",
    },
    {
      label: "Total Units",
      value: totalUnits.toLocaleString(),
      icon: Bus,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            Queue Monitoring
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Monitor passenger and vehicle queue records.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || !onRefresh}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {card.label}
                  </p>

                  <p className="mt-2 text-2xl font-bold text-gray-800">
                    {card.value}
                  </p>
                </div>

                <div
                  className={`rounded-xl p-3 ${card.color}`}
                >
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Latest Queue Record */}
      {latestLog && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Clock size={19} className="text-blue-600" />

            <h3 className="font-semibold text-gray-800">
              Latest Queue Record
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-gray-500">
                Route
              </p>

              <p className="mt-1 font-medium text-gray-800">
                {getRouteName(latestLog)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Terminal
              </p>

              <p className="mt-1 font-medium text-gray-800">
                {getTerminalName(latestLog)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Passengers
              </p>

              <p className="mt-1 font-medium text-gray-800">
                {Number(latestLog.passenger_count) || 0}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Recorded At
              </p>

              <p className="mt-1 font-medium text-gray-800">
                {formatDate(latestLog)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Queue Records Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold text-gray-800">
              Queue Records
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {filteredLogs.length} record
              {filteredLogs.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search queue records..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12">
            <RefreshCw
              size={28}
              className="animate-spin text-blue-600"
            />

            <p className="text-sm text-gray-500">
              Loading queue records...
            </p>
          </div>
        ) : filteredLogs.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <div className="mb-3 rounded-full bg-gray-100 p-4">
              <ClipboardList
                size={28}
                className="text-gray-400"
              />
            </div>

            <h4 className="font-semibold text-gray-700">
              {search
                ? "No matching records"
                : "No queue records yet"}
            </h4>

            <p className="mt-1 max-w-sm text-sm text-gray-500">
              {search
                ? "Try using a different search term."
                : "Queue records will appear here when they are submitted."}
            </p>
          </div>
        ) : (
          /* Records Table */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">
                    Route
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Terminal
                  </th>

                  <th className="px-5 py-4 text-center font-semibold">
                    Passengers
                  </th>

                  <th className="px-5 py-4 text-center font-semibold">
                    Units
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Recorded At
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredLogs.map((queue, index) => (
                  <tr
                    key={
                      getId(queue) ||
                      `${getId(queue.route_id)}-${index}`
                    }
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <MapPin
                          size={16}
                          className="shrink-0 text-blue-500"
                        />

                        <span className="font-medium text-gray-800">
                          {getRouteName(queue)}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {getTerminalName(queue)}
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-1 font-medium text-gray-800">
                        <Users
                          size={15}
                          className="text-green-600"
                        />

                        {Number(queue.passenger_count) || 0}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-1 font-medium text-gray-800">
                        <Bus
                          size={15}
                          className="text-purple-600"
                        />

                        {Number(queue.unit_count) || 0}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {formatDate(queue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
