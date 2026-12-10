import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  ExternalLink,
  Image as ImageIcon,
  RefreshCw,
  Search,
  ShieldAlert,
} from "lucide-react";

import StatusBadge from "../common/StatusBadge";

function getId(value) {
  if (value === null || value === undefined) return null;

  if (typeof value === "object") {
    return value._id ?? value.id ?? null;
  }

  return value;
}

function getRouteName(routeValue, routes) {
  if (routeValue && typeof routeValue === "object") {
    const origin = routeValue.origin_barangay;
    const destination = routeValue.destination_barangay;

    if (origin || destination) {
      return `${origin || "Unknown origin"} → ${
        destination || "Unknown destination"
      }`;
    }
  }

  const routeId = getId(routeValue);

  const route = routes.find(
    (item) => String(getId(item)) === String(routeId)
  );

  if (!route) return "Route information unavailable";

  return `${route.origin_barangay || "Unknown origin"} → ${
    route.destination_barangay || "Unknown destination"
  }`;
}

function getReporterName(reportedBy) {
  if (!reportedBy) return "Unknown reporter";

  if (typeof reportedBy === "object") {
    return (
      reportedBy.name ||
      reportedBy.full_name ||
      reportedBy.email ||
      "Unknown reporter"
    );
  }

  return "Registered user";
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function resolvePhotoUrl(photoUrl) {
  if (!photoUrl || typeof photoUrl !== "string") return "";

  if (/^https?:\/\//i.test(photoUrl)) {
    return photoUrl;
  }

  const apiUrl =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

  try {
    const apiOrigin = new URL(apiUrl, window.location.origin).origin;
    const path = photoUrl.startsWith("/")
      ? photoUrl
      : `/${photoUrl}`;

    return `${apiOrigin}${path}`;
  } catch {
    return photoUrl;
  }
}

export default function DisputeQueue({
  disputes = [],
  routes = [],
  loading = false,
  error = "",
  onRefresh,
}) {
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const statuses = useMemo(() => {
    return [
      ...new Set(
        disputes
          .map((dispute) =>
            String(dispute.status || "unknown")
              .trim()
              .toLowerCase()
          )
      ),
    ].sort();
  }, [disputes]);

  const filteredDisputes = useMemo(() => {
    return disputes.filter((dispute) => {
      const routeName = getRouteName(dispute.route_id, routes);
      const reporter = getReporterName(dispute.reported_by);

      const searchableText = [
        routeName,
        reporter,
        dispute.description,
        dispute.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        search.trim().toLowerCase()
      );

      const status = String(
        dispute.status || "unknown"
      ).toLowerCase();

      const matchesStatus =
        selectedStatus === "all" || status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [disputes, routes, search, selectedStatus]);

  const pendingCount = disputes.filter((dispute) =>
    ["pending", "under review", "in progress"].includes(
      String(dispute.status || "").toLowerCase().replace(/[_-]+/g, " ")
    )
  ).length;

  const resolvedCount = disputes.filter((dispute) =>
    ["resolved", "closed"].includes(
      String(dispute.status || "").toLowerCase()
    )
  ).length;

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
            <ShieldAlert size={18} />
            <span>TODA Management</span>
          </div>

          <h2 className="mt-2 text-2xl font-bold text-slate-800">
            Dispute Queue
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review passenger reports related to your transportation routes.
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

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Reports</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">
            {disputes.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Pending / In Review</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Resolved / Closed</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {resolvedCount}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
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
            placeholder="Search route, reporter, or description..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          value={selectedStatus}
          onChange={(event) => setSelectedStatus(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 sm:w-52"
        >
          <option value="all">All statuses</option>

          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) =>
                letter.toUpperCase()
              )}
            </option>
          ))}
        </select>
      </div>

      {/* Dispute list */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-1 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-slate-800">
              Reported Disputes
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {filteredDisputes.length} report
              {filteredDisputes.length === 1 ? "" : "s"} found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="mt-3 text-sm text-slate-500">
              Loading dispute reports...
            </p>
          </div>
        ) : filteredDisputes.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <ShieldAlert
              size={42}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-3 font-semibold text-slate-700">
              No disputes found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Reports will appear here when they are available.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredDisputes.map((dispute, index) => {
              const disputeId =
                getId(dispute) ?? `dispute-${index}`;

              const photoUrl = resolvePhotoUrl(
                dispute.photo_url
              );

              return (
                <article
                  key={disputeId}
                  className="p-5 transition hover:bg-slate-50"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-semibold text-slate-800">
                          {getRouteName(dispute.route_id, routes)}
                        </h4>

                        <StatusBadge
                          status={dispute.status || "Unknown"}
                          size="small"
                        />
                      </div>

                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                        {dispute.description ||
                          "No description provided."}
                      </p>

                      <div className="mt-4 flex flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:flex-wrap sm:gap-5">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(
                            dispute.created_at || dispute.createdAt
                          )}
                        </span>

                        <span>
                          Reported by:{" "}
                          <span className="font-medium text-slate-700">
                            {getReporterName(dispute.reported_by)}
                          </span>
                        </span>
                      </div>
                    </div>

                    {photoUrl && (
                      <a
                        href={photoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                      >
                        <ImageIcon size={16} />
                        View photo
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
