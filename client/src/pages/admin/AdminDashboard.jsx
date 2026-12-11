import { useEffect, useMemo, useState } from "react";

import {
  Activity,
  AlertTriangle,
  Clock,
  FileCheck,
  RefreshCw,
  Route,
  Users,
  Wallet,
  MapPin,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { useTransport } from "../../context/TransportContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getId(value) {
  if (value && typeof value === "object") {
    return value._id ?? value.id ?? "";
  }

  return value ?? "";
}

function getRouteName(route) {
  return `${route?.origin_barangay || "Unknown"} - ${
    route?.destination_barangay || "Unknown"
  }`;
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not available";
  }

  return parsed.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getDisputeDate(dispute) {
  return dispute?.created_at ?? dispute?.createdAt ?? null;
}

function StatCard({ title, value, description, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{title}</p>

          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {value}
          </h2>

          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || "unknown")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ");

  const styles = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-green-50 text-green-700",
    active: "bg-green-50 text-green-700",
    resolved: "bg-blue-50 text-blue-700",
    rejected: "bg-red-50 text-red-700",
    expired: "bg-red-50 text-red-700",
    suspended: "bg-orange-50 text-orange-700",
    revoked: "bg-orange-50 text-orange-700",
    unknown: "bg-slate-100 text-slate-600",
  };

  const displayStatus = normalized.replace(/\b\w/g, (letter) =>
    letter.toUpperCase(),
  );

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[normalized] || styles.unknown
      }`}
    >
      {displayStatus}
    </span>
  );
}

export default function AdminDashboard() {
  const {
    routes = [],
    fares = [],
    disputes = [],
    permits = [],
    queueLogs = [],
    errors = {},
    loading = false,
    refreshData,
  } = useTransport();

  const [terminals, setTerminals] = useState([]);
  const [terminalLoading, setTerminalLoading] = useState(true);
  const [terminalError, setTerminalError] = useState("");

  const fetchTerminals = async () => {
    try {
      setTerminalLoading(true);
      setTerminalError("");

      const response = await fetch(`${API_URL}/terminals`, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load registered terminals.",
        );
      }

      setTerminals(
        Array.isArray(data)
          ? data
          : Array.isArray(data.terminals)
            ? data.terminals
            : [],
      );
    } catch (error) {
      setTerminalError(
        error.message || "Unable to load registered terminals.",
      );
    } finally {
      setTerminalLoading(false);
    }
  };

  useEffect(() => {
    fetchTerminals();
  }, []);

  const handleRefresh = async () => {
    await Promise.allSettled([
      Promise.resolve(refreshData?.()),
      fetchTerminals(),
    ]);
  };

  const pendingDisputes = disputes.filter(
    (dispute) => String(dispute.status || "").toLowerCase() === "pending",
  ).length;

  const activePermits = permits.filter((permit) => {
    const status = String(permit.status || "").toLowerCase();

    if (status !== "active" && status !== "approved") {
      return false;
    }

    if (!permit.expiry_date) {
      return false;
    }

    const expiry = new Date(
      `${permit.expiry_date}`.slice(0, 10) + "T23:59:59",
    );

    if (Number.isNaN(expiry.getTime())) {
      return false;
    }

    return expiry >= new Date();
  }).length;

  const totalPassengers = queueLogs.reduce(
    (total, log) => total + Number(log.passenger_count || 0),
    0,
  );

  const totalUnits = queueLogs.reduce(
    (total, log) => total + Number(log.unit_count || 0),
    0,
  );

  const routeActivity = useMemo(() => {
    const grouped = {};

    queueLogs.forEach((log) => {
      const routeId = getId(log.route_id);

      const route = routes.find(
        (item) => String(getId(item)) === String(routeId),
      );

      const routeName = route
        ? getRouteName(route)
        : log.route_id && typeof log.route_id === "object"
          ? getRouteName(log.route_id)
          : `Route ${routeId || "Unknown"}`;

      grouped[routeName] =
        (grouped[routeName] || 0) + Number(log.passenger_count || 0);
    });

    return Object.entries(grouped)
      .map(([route, passengers]) => ({
        route: route.length > 24 ? `${route.slice(0, 21)}...` : route,
        passengers,
      }))
      .sort((a, b) => b.passengers - a.passengers)
      .slice(0, 6);
  }, [queueLogs, routes]);

  const recentDisputes = useMemo(() => {
    return [...disputes]
      .sort((a, b) => {
        const dateA = new Date(getDisputeDate(a) || 0).getTime();
        const dateB = new Date(getDisputeDate(b) || 0).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [disputes]);

  const hasErrors =
    Object.values(errors).some(Boolean) || Boolean(terminalError);

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Activity size={18} />
              <span>BaoTrack Administration</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
              Admin Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor transportation operations and system records.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || terminalLoading}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                loading || terminalLoading ? "animate-spin" : ""
              }
            />
            Refresh Dashboard
          </button>
        </div>

        {/* Loading */}
        {(loading || terminalLoading) && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
            Loading dashboard information...
          </div>
        )}

        {/* API errors */}
        {hasErrors && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3 text-amber-800">
              <AlertTriangle size={20} className="mt-0.5 shrink-0" />

              <div>
                <p className="font-semibold">
                  Some dashboard records could not be loaded.
                </p>

                <ul className="mt-2 space-y-1 text-sm">
                  {Object.entries(errors)
                    .filter(([, message]) => Boolean(message))
                    .map(([key, message]) => (
                      <li key={key}>
                        <strong>{key}:</strong> {message}
                      </li>
                    ))}

                  {terminalError && (
                    <li>
                      <strong>Terminals:</strong> {terminalError}
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Summary cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            title="Registered Routes"
            value={routes.length}
            description="Available transportation routes"
            icon={Route}
            color="blue"
          />

          <StatCard
            title="Registered Terminals"
            value={terminalLoading ? "..." : terminals.length}
            description="Registered transportation terminals"
            icon={MapPin}
            color="purple"
          />

          <StatCard
            title="Fare Records"
            value={fares.length}
            description="Registered fare matrices"
            icon={Wallet}
            color="green"
          />

          <StatCard
            title="Pending Disputes"
            value={pendingDisputes}
            description={`${disputes.length} total dispute records`}
            icon={AlertTriangle}
            color="amber"
          />

          <StatCard
            title="Active Permits"
            value={activePermits}
            description={`${permits.length} total permit records`}
            icon={FileCheck}
            color="purple"
          />
        </section>

        {/* Queue summary */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard
            title="Recorded Passengers"
            value={totalPassengers.toLocaleString("en-PH")}
            description="Passengers in queue records"
            icon={Users}
            color="blue"
          />

          <StatCard
            title="Available Units Recorded"
            value={totalUnits.toLocaleString("en-PH")}
            description="Units in queue records"
            icon={Activity}
            color="green"
          />

          <StatCard
            title="Queue Records"
            value={queueLogs.length}
            description="Total recorded queue entries"
            icon={Clock}
            color="purple"
          />
        </section>

        {/* Passenger chart */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-800">
              Passenger Volume by Route
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Passenger totals from recorded queue logs
            </p>
          </div>

          {routeActivity.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No queue activity available.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={routeActivity}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -15,
                    bottom: 45,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />

                  <XAxis
                    dataKey="route"
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                    height={65}
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Bar
                    dataKey="passengers"
                    name="Passengers"
                    fill="#8b9cf7"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Recent disputes */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold text-slate-800">
                Recent Disputes
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest reported transportation issues
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {disputes.length} records
            </span>
          </div>

          {recentDisputes.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              No dispute records available.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Route</th>
                    <th className="px-5 py-3">Description</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {recentDisputes.map((dispute) => {
                    const routeId = getId(dispute.route_id);

                    const route = routes.find(
                      (item) => String(getId(item)) === String(routeId),
                    );

                    const routeName = route
                      ? getRouteName(route)
                      : dispute.route_id &&
                          typeof dispute.route_id === "object"
                        ? getRouteName(dispute.route_id)
                        : `Route ${routeId || "Unknown"}`;

                    return (
                      <tr key={getId(dispute)}>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {formatDate(getDisputeDate(dispute))}
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-700">
                          {routeName}
                        </td>

                        <td className="max-w-xs px-5 py-4 text-slate-600">
                          <p className="truncate">
                            {dispute.description || "No description"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={dispute.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
