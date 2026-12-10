import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bus,
  Users,
  MapPin,
  RefreshCw,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
} from "lucide-react";

import vehicleService from "../../services/vehicleService";
import dispatchService from "../../services/dispatchService";

const ACTIVE_STATUSES = ["Assigned", "Preparing", "Departed"];

const initialForm = {
  route_id: "",
  vehicle_id: "",
  passenger_count: "",
};

const getId = (value) => {
  if (value && typeof value === "object") {
    return value.id ?? value._id ?? "";
  }

  return value ?? "";
};

const getRouteName = (route) => {
  if (!route) return "Unknown route";

  return `${route.origin_barangay || "Unknown"} → ${
    route.destination_barangay || "Unknown"
  }`;
};

const getStatusStyle = (status) => {
  const styles = {
    Assigned: "bg-blue-100 text-blue-700",
    Preparing: "bg-yellow-100 text-yellow-700",
    Departed: "bg-purple-100 text-purple-700",
    Arrived: "bg-green-100 text-green-700",
  };

  return styles[status] || "bg-gray-100 text-gray-700";
};

const formatDate = (value) => {
  if (!value) return "Unknown date";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function DispatchManager({ routes = [] }) {
  const [vehicles, setVehicles] = useState([]);
  const [dispatches, setDispatches] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [vehicleData, dispatchData] = await Promise.all([
        vehicleService.getAll(),
        dispatchService.getAll(),
      ]);

      setVehicles(vehicleData);
      setDispatches(dispatchData);
    } catch (err) {
      setError(err.message || "Failed to load dispatch information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Identify vehicles that already have active dispatches.
  const activeVehicleIds = useMemo(() => {
    return new Set(
      dispatches
        .filter((dispatch) => ACTIVE_STATUSES.includes(dispatch.status))
        .map((dispatch) => String(getId(dispatch.vehicle_id))),
    );
  }, [dispatches]);

  // Only vehicles with a driver, terminal, and no active dispatch
  // can receive a new assignment.
  const availableVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const vehicleId = String(getId(vehicle));

      return (
        vehicle.driver_user_id &&
        vehicle.terminal_id &&
        vehicle.driver &&
        vehicle.terminal &&
        !activeVehicleIds.has(vehicleId)
      );
    });
  }, [vehicles, activeVehicleIds]);

  const selectedVehicle = vehicles.find(
    (vehicle) => String(getId(vehicle)) === String(form.vehicle_id),
  );

  const selectedRoute = routes.find(
    (route) => String(getId(route)) === String(form.route_id),
  );

  const activeDispatches = dispatches.filter((dispatch) =>
    ACTIVE_STATUSES.includes(dispatch.status),
  );

  const completedDispatches = dispatches.filter(
    (dispatch) => dispatch.status === "Arrived",
  );

  const filteredDispatches = dispatches.filter((dispatch) => {
    if (statusFilter === "Active") {
      return ACTIVE_STATUSES.includes(dispatch.status);
    }

    if (statusFilter === "Completed") {
      return dispatch.status === "Arrived";
    }

    return true;
  });

  const statusCounts = {
    Assigned: dispatches.filter((dispatch) => dispatch.status === "Assigned")
      .length,

    Preparing: dispatches.filter((dispatch) => dispatch.status === "Preparing")
      .length,

    Departed: dispatches.filter((dispatch) => dispatch.status === "Departed")
      .length,

    Arrived: completedDispatches.length,
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.route_id || !form.vehicle_id || !form.passenger_count) {
      setError("Please complete all required fields.");
      return;
    }

    if (!selectedVehicle?.terminal_id) {
      setError("The selected vehicle has no assigned terminal.");
      return;
    }

    const passengerCount = Number(form.passenger_count);

    if (!Number.isInteger(passengerCount) || passengerCount <= 0) {
      setError("Passenger count must be a positive whole number.");
      return;
    }

    try {
      setSubmitting(true);

      await dispatchService.create({
        route_id: Number(form.route_id),
        vehicle_id: Number(form.vehicle_id),
        terminal_id: Number(getId(selectedVehicle.terminal_id)),
        passenger_count: passengerCount,
      });

      setSuccess("Dispatch successfully assigned to the driver.");
      setForm(initialForm);

      await loadData();
    } catch (err) {
      setError(err.message || "Failed to create dispatch.");
    } finally {
      setSubmitting(false);
    }
  };

  const summaryCards = [
    {
      label: "Total Dispatches",
      value: dispatches.length,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Active Dispatches",
      value: activeDispatches.length,
      icon: Activity,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      label: "Completed Dispatches",
      value: completedDispatches.length,
      icon: CheckCircle2,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            Dispatch Management
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Assign vehicles to routes and monitor dispatch activities.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Dispatch Status Filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        {["All", "Active", "Completed"].map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setStatusFilter(filter)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              statusFilter === filter
                ? "bg-blue-600 text-white"
                : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>

                  <p className="mt-2 text-2xl font-bold text-gray-800">
                    {card.value}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dispatch Status Overview */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Assigned",
            value: statusCounts.Assigned,
            color: "border-blue-200 bg-blue-50 text-blue-700",
          },
          {
            label: "Preparing",
            value: statusCounts.Preparing,
            color: "border-yellow-200 bg-yellow-50 text-yellow-700",
          },
          {
            label: "Departed",
            value: statusCounts.Departed,
            color: "border-purple-200 bg-purple-50 text-purple-700",
          },
          {
            label: "Arrived",
            value: statusCounts.Arrived,
            color: "border-green-200 bg-green-50 text-green-700",
          },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-xl border p-4 ${item.color}`}
          >
            <p className="text-sm font-medium">{item.label}</p>

            <p className="mt-2 text-2xl font-bold">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <p>{success}</p>
        </div>
      )}

      {/* Create Dispatch Form */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Send size={20} className="text-blue-600" />

          <div>
            <h3 className="font-semibold text-gray-800">
              Create Dispatch Assignment
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Assign an available vehicle and driver to a route.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Route */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Route *
              </label>

              <select
                name="route_id"
                value={form.route_id}
                onChange={handleChange}
                required
                disabled={loading || routes.length === 0}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
              >
                <option value="">Select a route</option>

                {routes.map((route) => (
                  <option key={getId(route)} value={getId(route)}>
                    {getRouteName(route)}
                  </option>
                ))}
              </select>
            </div>

            {/* Vehicle */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Available Vehicle *
              </label>

              <select
                name="vehicle_id"
                value={form.vehicle_id}
                onChange={handleChange}
                required
                disabled={loading || availableVehicles.length === 0}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
              >
                <option value="">Select a vehicle</option>

                {availableVehicles.map((vehicle) => (
                  <option key={getId(vehicle)} value={getId(vehicle)}>
                    {vehicle.plate_number} —{" "}
                    {vehicle.driver?.name || vehicle.driver_name}
                  </option>
                ))}
              </select>

              {availableVehicles.length === 0 && !loading && (
                <p className="mt-1 text-xs text-amber-600">
                  No available vehicles with assigned drivers and terminals.
                </p>
              )}
            </div>

            {/* Assigned Driver */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Assigned Driver
              </label>

              <input
                type="text"
                value={
                  selectedVehicle?.driver?.name ||
                  selectedVehicle?.driver_name ||
                  ""
                }
                readOnly
                placeholder="Automatically selected"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600 outline-none"
              />
            </div>

            {/* Assigned Terminal */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Assigned Terminal
              </label>

              <input
                type="text"
                value={selectedVehicle?.terminal?.name || ""}
                readOnly
                placeholder="Automatically selected"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600 outline-none"
              />
            </div>

            {/* Passenger Count */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Passenger Count *
              </label>

              <input
                type="number"
                name="passenger_count"
                min="1"
                step="1"
                value={form.passenger_count}
                onChange={handleChange}
                required
                placeholder="Enter passenger count"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {selectedRoute && selectedVehicle && (
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
              <p className="mb-2 text-sm font-semibold text-blue-800">
                Assignment Summary
              </p>

              <div className="grid grid-cols-1 gap-2 text-sm text-blue-900 sm:grid-cols-2">
                <p>
                  <strong>Route:</strong> {getRouteName(selectedRoute)}
                </p>

                <p>
                  <strong>Vehicle:</strong> {selectedVehicle.plate_number}
                </p>

                <p>
                  <strong>Driver:</strong>{" "}
                  {selectedVehicle.driver?.name || selectedVehicle.driver_name}
                </p>

                <p>
                  <strong>Terminal:</strong>{" "}
                  {selectedVehicle.terminal?.name || "Unknown"}
                </p>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={
                submitting ||
                loading ||
                !availableVehicles.length ||
                !routes.length
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}

              {submitting ? "Assigning..." : "Create Dispatch"}
            </button>
          </div>
        </form>
      </div>

      {/* Dispatch Records */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800">Dispatch Records</h3>

          <p className="mt-1 text-sm text-gray-500">
            Monitor assigned vehicles and their current dispatch statuses.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12">
            <RefreshCw size={28} className="animate-spin text-blue-600" />

            <p className="text-sm text-gray-500">Loading dispatch records...</p>
          </div>
        ) : dispatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <ClipboardList size={32} className="mb-3 text-gray-400" />

            <h4 className="font-semibold text-gray-700">
              No dispatch records yet
            </h4>

            <p className="mt-1 text-sm text-gray-500">
              New dispatch assignments will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Dispatch</th>
                  <th className="px-5 py-4 font-semibold">Route</th>
                  <th className="px-5 py-4 font-semibold">Vehicle / Driver</th>
                  <th className="px-5 py-4 font-semibold">Terminal</th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Passengers
                  </th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Assigned At</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredDispatches.map((dispatch) => (
                  <tr
                    key={getId(dispatch)}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-semibold text-gray-800">
                      #{getId(dispatch)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="shrink-0 text-blue-500" />

                        <span className="font-medium text-gray-800">
                          {getRouteName(dispatch.route)}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {dispatch.vehicle?.plate_number || "Unknown vehicle"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {dispatch.vehicle?.driver?.name ||
                          dispatch.vehicle?.driver_name ||
                          "No driver"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {dispatch.terminal?.name || "Unknown terminal"}
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-1 font-medium text-gray-800">
                        <Users size={15} className="text-green-600" />
                        {Number(dispatch.passenger_count) || 0}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(dispatch.status)}`}
                      >
                        {dispatch.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {formatDate(dispatch.created_at || dispatch.createdAt)}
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
