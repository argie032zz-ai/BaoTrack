import { useState } from "react";
import {
  Activity,
  Bus,
  Users,
  MapPin,
  Send,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Megaphone,
  RefreshCw,
} from "lucide-react";

import { useTransport } from "../context/TransportContext";
import queueService from "../services/queueService";

import QueueTracker from "../components/dispatcher/QueueTracker";
import StandbyCallModal from "../components/dispatcher/StandbyCallModal";
import DispatchManager from "../components/dispatcher/DispatchManager";

const initialForm = {
  route_id: "",
  terminal_id: "",
  passenger_count: "",
  unit_count: "",
};

const getId = (item) => {
  if (item && typeof item === "object") {
    return item.id ?? item._id ?? "";
  }

  return item ?? "";
};

const getRouteName = (route) =>
  `${route?.origin_barangay || "Unknown origin"} → ${
    route?.destination_barangay || "Unknown destination"
  }`;

export default function DispatcherDashboard() {
  const {
    routes = [],
    queueLogs = [],
    loading = false,
    errors = {},
    refreshData,
  } = useTransport();

  const [form, setForm] = useState(initialForm);

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [showStandbyModal, setShowStandbyModal] = useState(false);

  // Dashboard totals.
  const totalPassengers = queueLogs.reduce(
    (total, log) =>
      total + (Number(log.passenger_count) || 0),
    0
  );

  const totalUnits = queueLogs.reduce(
    (total, log) =>
      total + (Number(log.unit_count) || 0),
    0
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  // Submit a queue record.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (!form.route_id) {
      setErrorMessage("Please select a route.");
      return;
    }

    if (!form.terminal_id) {
      setErrorMessage("Please enter a terminal ID.");
      return;
    }

    if (
      form.passenger_count === "" ||
      form.unit_count === ""
    ) {
      setErrorMessage(
        "Please enter both passenger and vehicle counts."
      );
      return;
    }

    const terminalId = Number(form.terminal_id);
    const passengerCount = Number(form.passenger_count);
    const unitCount = Number(form.unit_count);

    if (!Number.isInteger(terminalId) || terminalId <= 0) {
      setErrorMessage("Please enter a valid terminal ID.");
      return;
    }

    if (
      !Number.isInteger(passengerCount) ||
      passengerCount < 0
    ) {
      setErrorMessage(
        "Passenger count must be a non-negative whole number."
      );
      return;
    }

    if (!Number.isInteger(unitCount) || unitCount < 0) {
      setErrorMessage(
        "Vehicle count must be a non-negative whole number."
      );
      return;
    }

    const payload = {
      route_id: Number(form.route_id),
      terminal_id: terminalId,
      passenger_count: passengerCount,
      unit_count: unitCount,
    };

    try {
      setSubmitting(true);

      await queueService.create(payload);

      setForm(initialForm);

      const refreshResult = await refreshData();

      if (refreshResult?.errors?.queueLogs) {
        setSuccessMessage(
          "Queue record saved, but the queue list could not be refreshed. Please refresh the dashboard."
        );
      } else {
        setSuccessMessage(
          "Queue record submitted successfully."
        );
      }
    } catch (error) {
      setErrorMessage(
        error.message || "Unable to submit queue record."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Standby calls are currently prepared locally only.
  // No backend endpoint saves or broadcasts them yet.
  const handleStandbyConfirm = async (payload) => {
    console.info("Standby call prepared:", payload);

    setSuccessMessage(
      "Standby call prepared locally. It has not been saved or broadcast."
    );

    setErrorMessage("");
  };

  const handleRefresh = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const result = await refreshData();

      if (result?.errors?.queueLogs) {
        setErrorMessage(
          result.errors.queueLogs
        );
      }
    } catch (error) {
      setErrorMessage(
        error.message || "Unable to refresh dashboard data."
      );
    }
  };

  return (
    <div className="space-y-8">

      {/* Dashboard Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Activity
              size={22}
              className="text-[var(--text-dark,#2e4540)]"
            />

            <h2 className="text-2xl font-bold text-gray-800">
              Dispatcher Dashboard
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Monitor passenger queues and manage terminal operations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />

          Refresh Dashboard
        </button>
      </section>

      {/* Success Message */}
      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700"
        >
          <CheckCircle2
            size={20}
            className="mt-0.5 shrink-0"
          />

          <p className="text-sm font-medium">
            {successMessage}
          </p>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
        >
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0"
          />

          <p className="text-sm font-medium">
            {errorMessage}
          </p>
        </div>
      )}

      {/* Queue Loading Error */}
      {errors.queueLogs && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          Unable to load queue records: {errors.queueLogs}
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Queue Records
              </p>

              <h3 className="mt-2 text-3xl font-bold text-gray-800">
                {queueLogs.length}
              </h3>
            </div>

            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <ClipboardList size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Passengers
              </p>

              <h3 className="mt-2 text-3xl font-bold text-gray-800">
                {totalPassengers.toLocaleString()}
              </h3>
            </div>

            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <Users size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Vehicle Units
              </p>

              <h3 className="mt-2 text-3xl font-bold text-gray-800">
                {totalUnits.toLocaleString()}
              </h3>
            </div>

            <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
              <Bus size={25} />
            </div>
          </div>
        </div>

      </section>

      {/* Queue Record Form */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <ClipboardList size={23} />
          </div>

          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Record Passenger Queue
            </h3>

            <p className="text-sm text-gray-500">
              Submit the current passenger and vehicle queue information.
            </p>
          </div>
        </div>

        {routes.length === 0 && !loading && (
          <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            No routes are currently available. Add a route before
            submitting a queue record.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            {/* Route */}
            <div>
              <label
                htmlFor="route_id"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Route
              </label>

              <div className="relative">
                <MapPin
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <select
                  id="route_id"
                  name="route_id"
                  value={form.route_id}
                  onChange={handleChange}
                  required
                  disabled={loading || routes.length === 0}
                  className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                >
                  <option value="">
                    Select a route
                  </option>

                  {routes.map((route) => (
                    <option
                      key={getId(route)}
                      value={getId(route)}
                    >
                      {getRouteName(route)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Terminal ID */}
            <div>
              <label
                htmlFor="terminal_id"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Terminal ID
              </label>

              <div className="relative">
                <MapPin
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="terminal_id"
                  name="terminal_id"
                  type="number"
                  min="1"
                  step="1"
                  value={form.terminal_id}
                  onChange={handleChange}
                  placeholder="Enter terminal ID"
                  required
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <p className="mt-1 text-xs text-gray-400">
                Enter the ID of an existing terminal.
              </p>
            </div>

            {/* Passenger Count */}
            <div>
              <label
                htmlFor="passenger_count"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Passenger Count
              </label>

              <div className="relative">
                <Users
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="passenger_count"
                  name="passenger_count"
                  type="number"
                  min="0"
                  step="1"
                  value={form.passenger_count}
                  onChange={handleChange}
                  placeholder="Enter passenger count"
                  required
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Vehicle Unit Count */}
            <div>
              <label
                htmlFor="unit_count"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Vehicle Unit Count
              </label>

              <div className="relative">
                <Bus
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="unit_count"
                  name="unit_count"
                  type="number"
                  min="0"
                  step="1"
                  value={form.unit_count}
                  onChange={handleChange}
                  placeholder="Enter number of units"
                  required
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

          </div>

          {/* Form Actions */}
          <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={() => {
                setForm(initialForm);
                setErrorMessage("");
                setSuccessMessage("");
              }}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Clear Form
            </button>

            <button
              type="submit"
              disabled={
                submitting ||
                loading ||
                routes.length === 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--text-dark,#2e4540)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={16} />

              {submitting
                ? "Submitting..."
                : "Submit Queue Record"}
            </button>

          </div>
        </form>
      </section>

      {/* Standby Call */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
            <Megaphone size={24} />
          </div>

          <div>
            <h3 className="font-bold text-gray-800">
              Standby Vehicle Call
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Prepare a standby vehicle announcement for a selected route.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSuccessMessage("");
            setErrorMessage("");
            setShowStandbyModal(true);
          }}
          disabled={routes.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Megaphone size={17} />
          Create Standby Call
        </button>
      </section>

      <DispatchManager routes={routes} />

      {/* Queue Tracker */}
      <QueueTracker
        queueLogs={queueLogs}
        routes={routes}
        loading={loading}
        onRefresh={refreshData}
      />

      {/* Standby Call Modal */}
      <StandbyCallModal
        isOpen={showStandbyModal}
        onClose={() => setShowStandbyModal(false)}
        routes={routes}
        onConfirm={handleStandbyConfirm}
      />

    </div>
  );
}
