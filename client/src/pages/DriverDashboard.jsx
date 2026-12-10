import { useCallback, useEffect, useState } from "react";
import {
  Bus,
  MapPin,
  Clock,
  Users,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Route,
} from "lucide-react";

import dispatchService from "../services/dispatchService";

const statusSteps = ["Assigned", "Preparing", "Departed", "Arrived"];

const statusStyles = {
  Assigned: "bg-blue-100 text-blue-700",
  Preparing: "bg-amber-100 text-amber-700",
  Departed: "bg-purple-100 text-purple-700",
  Arrived: "bg-emerald-100 text-emerald-700",
};

function getNextStatus(status) {
  const index = statusSteps.indexOf(status);

  if (index < 0 || index === statusSteps.length - 1) {
    return null;
  }

  return statusSteps[index + 1];
}

export default function DriverDashboard({ user }) {
  const [dispatches, setDispatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDispatches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await dispatchService.getAll();

      setDispatches(data);
    } catch (err) {
      setError(err.message || "Failed to load your assigned dispatches.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDispatches();
  }, [loadDispatches]);

  const handleStatusUpdate = async (dispatchId, nextStatus) => {
    try {
      setUpdatingId(dispatchId);
      setError("");
      setSuccess("");

      await dispatchService.updateStatus(dispatchId, nextStatus);

      setSuccess(`Dispatch status updated to ${nextStatus}.`);

      await loadDispatches();
    } catch (err) {
      setError(err.message || "Failed to update dispatch status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const activeDispatches = dispatches.filter(
    (dispatch) => dispatch.status !== "Arrived"
  );

  const completedDispatches = dispatches.filter(
    (dispatch) => dispatch.status === "Arrived"
  );

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Driver Portal
          </p>

          <h2 className="mt-1 text-2xl font-bold text-slate-800">
            Welcome, {user?.name || "Driver"}!
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View your assigned trips and update your dispatch progress.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDispatches}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Bus size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Active Dispatches</p>
              <p className="text-2xl font-bold text-slate-800">
                {activeDispatches.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle2 size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Completed Dispatches</p>
              <p className="text-2xl font-bold text-slate-800">
                {completedDispatches.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Dispatch list */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800">
            My Assigned Dispatches
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Dispatches assigned to your vehicle will appear here.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading your dispatches...
          </div>
        ) : dispatches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Bus size={36} className="mx-auto text-slate-300" />

            <h4 className="mt-3 font-semibold text-slate-700">
              No dispatches assigned
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              Your dispatcher has not assigned a trip to your vehicle yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {dispatches.map((dispatch) => {
              const nextStatus = getNextStatus(dispatch.status);
              const isUpdating = updatingId === dispatch.id;

              return (
                <article
                  key={dispatch.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  {/* Card header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Dispatch #{dispatch.id}
                      </p>

                      <h4 className="mt-1 font-bold text-slate-800">
                        {dispatch.vehicle?.plate_number || "Vehicle"}
                      </h4>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        statusStyles[dispatch.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {dispatch.status}
                    </span>
                  </div>

                  <div className="space-y-5 p-5">
                    {/* Route */}
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <Route size={15} />
                        Assigned Route
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-800">
                          {dispatch.route?.origin_barangay || "Unknown"}
                        </span>

                        <ArrowRight size={17} className="text-emerald-600" />

                        <span className="font-semibold text-slate-800">
                          {dispatch.route?.destination_barangay || "Unknown"}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                        <Clock size={15} />
                        Estimated travel time:{" "}
                        {dispatch.route?.travel_time_min ?? "N/A"}
                        {dispatch.route?.travel_time_min != null ? " minutes" : ""}
                      </div>
                    </div>

                    {/* Details */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                          <Users size={19} />
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Passenger Count
                          </p>

                          <p className="font-semibold text-slate-800">
                            {dispatch.passenger_count}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600">
                          <MapPin size={19} />
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">Terminal</p>

                          <p className="font-semibold text-slate-800">
                            {dispatch.terminal?.name || "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Status progress */}
                    <div>
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Dispatch Progress
                      </p>

                      <div className="grid grid-cols-4 gap-2">
                        {statusSteps.map((step, index) => {
                          const currentIndex = statusSteps.indexOf(
                            dispatch.status
                          );

                          const isComplete = index <= currentIndex;

                          return (
                            <div key={step}>
                              <div
                                className={`h-2 rounded-full ${
                                  isComplete
                                    ? "bg-emerald-500"
                                    : "bg-slate-200"
                                }`}
                              />

                              <p
                                className={`mt-2 text-center text-[10px] font-semibold sm:text-xs ${
                                  isComplete
                                    ? "text-emerald-700"
                                    : "text-slate-400"
                                }`}
                              >
                                {step}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Status action */}
                    {nextStatus ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <p className="text-xs text-slate-500">
                          Next step:{" "}
                          <span className="font-semibold text-slate-700">
                            {nextStatus}
                          </span>
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            handleStatusUpdate(dispatch.id, nextStatus)
                          }
                          disabled={isUpdating}
                          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isUpdating
                            ? "Updating..."
                            : `Mark as ${nextStatus}`}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-sm font-semibold text-emerald-700">
                        <CheckCircle2 size={18} />
                        This dispatch has been completed.
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
