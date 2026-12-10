import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CarFront,
  Clock,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";

import StatusBadge from "../common/StatusBadge";

function getId(value) {
  if (value === null || value === undefined) return null;

  if (typeof value === "object") {
    return value._id ?? value.id ?? null;
  }

  return value;
}

function getVehicle(permit) {
  if (permit.vehicle_id && typeof permit.vehicle_id === "object") {
    return permit.vehicle_id;
  }

  if (permit.vehicle && typeof permit.vehicle === "object") {
    return permit.vehicle;
  }

  return null;
}

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getPermitStatus(permit) {
  const status = String(permit.status || "").trim().toLowerCase();

  // Explicit non-active statuses take priority.
  if (
    status.includes("revok") ||
    status.includes("suspend") ||
    status.includes("reject") ||
    status.includes("cancel")
  ) {
    return permit.status;
  }

  if (status.includes("pending")) {
    return "Pending";
  }

  if (permit.expiry_date) {
    const expiryDate = new Date(permit.expiry_date);

    if (
      !Number.isNaN(expiryDate.getTime()) &&
      expiryDate < new Date()
    ) {
      return "Expired";
    }
  }

  if (
    status.includes("active") ||
    status.includes("valid") ||
    status.includes("approved")
  ) {
    return "Active";
  }

  return permit.status || "Unknown";
}

function getStatusStyle(status) {
  const normalized = String(status).toLowerCase();

  if (normalized === "active" || normalized === "valid") {
    return "text-green-700 bg-green-50";
  }

  if (normalized === "expired") {
    return "text-red-700 bg-red-50";
  }

  if (normalized === "pending") {
    return "text-amber-700 bg-amber-50";
  }

  return "text-slate-700 bg-slate-100";
}

export default function PermitTracker({
  permits = [],
  loading = false,
  error = "",
  onRefresh,
}) {
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const permitRecords = useMemo(() => {
    return permits.map((permit) => ({
      ...permit,
      displayStatus: getPermitStatus(permit),
    }));
  }, [permits]);

  const filteredPermits = useMemo(() => {
    return permitRecords.filter((permit) => {
      const vehicle = getVehicle(permit);

      const searchableText = [
        permit.franchise_no,
        vehicle?.plate_number,
        vehicle?.driver_name,
        permit.status,
        permit.displayStatus,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        search.trim().toLowerCase()
      );

      const matchesStatus =
        selectedStatus === "all" ||
        String(permit.displayStatus).toLowerCase() === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [permitRecords, search, selectedStatus]);

  const activeCount = permitRecords.filter(
    (permit) =>
      String(permit.displayStatus).toLowerCase() === "active"
  ).length;

  const expiredCount = permitRecords.filter(
    (permit) =>
      String(permit.displayStatus).toLowerCase() === "expired"
  ).length;

  const pendingCount = permitRecords.filter(
    (permit) =>
      String(permit.displayStatus).toLowerCase() === "pending"
  ).length;

  const statusOptions = [
    ...new Set(
      permitRecords.map((permit) =>
        String(permit.displayStatus).toLowerCase()
      )
    ),
  ].sort();

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
            <ShieldCheck size={18} />
            <span>TODA Management</span>
          </div>

          <h2 className="mt-2 text-2xl font-bold text-slate-800">
            Permit Tracker
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Monitor registered vehicle franchises and permit validity.
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Total Permits
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {permits.length}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ShieldCheck size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Active Permits
              </p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {activeCount}
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CarFront size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Expired Permits
              </p>
              <p className="mt-2 text-3xl font-bold text-red-600">
                {expiredCount}
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Clock size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Pending Permits
              </p>
              <p className="mt-2 text-3xl font-bold text-amber-600">
                {pendingCount}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <CalendarDays size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Expired permit notice */}
      {expiredCount > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div>
            <h3 className="font-semibold text-red-800">
              Expired permits detected
            </h3>
            <p className="mt-1 text-sm text-red-700">
              There {expiredCount === 1 ? "is" : "are"} {expiredCount}{" "}
              permit record{expiredCount === 1 ? "" : "s"} with an expired
              validity date. Review these records and verify their current
              status.
            </p>
          </div>
        </div>
      )}

      {/* Search and filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search franchise, plate number, or driver..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          value={selectedStatus}
          onChange={(event) => setSelectedStatus(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 sm:w-52"
        >
          <option value="all">All statuses</option>

          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status.replace(/\b\w/g, (letter) =>
                letter.toUpperCase()
              )}
            </option>
          ))}
        </select>
      </div>

      {/* Permit table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h3 className="font-semibold text-slate-800">
            Registered Vehicle Permits
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {filteredPermits.length} permit record
            {filteredPermits.length === 1 ? "" : "s"} found
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="mt-3 text-sm text-slate-500">
              Loading permit records...
            </p>
          </div>
        ) : filteredPermits.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <ShieldCheck
              size={42}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-3 font-semibold text-slate-700">
              No permit records found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Franchise Number</th>
                  <th className="px-5 py-4">Vehicle</th>
                  <th className="px-5 py-4">Driver</th>
                  <th className="px-5 py-4">Issue Date</th>
                  <th className="px-5 py-4">Expiry Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredPermits.map((permit, index) => {
                  const permitId =
                    getId(permit) ?? `permit-${index}`;

                  const vehicle = getVehicle(permit);
                  const status = permit.displayStatus;

                  return (
                    <tr
                      key={permitId}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <span className="font-semibold text-slate-800">
                          {permit.franchise_no || "Not assigned"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-800">
                          {vehicle?.plate_number || "Vehicle details unavailable"}
                        </div>

                        <div className="mt-1 text-xs text-slate-500">
                          Vehicle ID:{" "}
                          {getId(permit.vehicle_id) || "Not available"}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {vehicle?.driver_name || "Not specified"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(permit.issue_date)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium ${getStatusStyle(
                            status
                          )}`}
                        >
                          {formatDate(permit.expiry_date)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={status} size="small" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
