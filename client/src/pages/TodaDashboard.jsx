import { useMemo } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Clock,
  FileText,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { useTransport } from "../context/TransportContext";

import DisputeQueue from "../components/toda/DisputeQueue";
import PermitTracker from "../components/toda/PermitTracker";

// Determine the displayed status of a permit.
function getPermitStatus(permit) {
  const status = String(permit?.status || "").toLowerCase();

  if (status.includes("revoke") || status.includes("suspend")) {
    return "Suspended";
  }

  if (status.includes("expire")) {
    return "Expired";
  }

  if (status.includes("pending")) {
    return "Pending";
  }

  if (
    status.includes("active") ||
    status.includes("valid") ||
    status.includes("approved")
  ) {
    return "Active";
  }

  // Check the expiry date if no recognized status exists.
  if (permit?.expiry_date) {
    const expiry = new Date(permit.expiry_date);

    if (!Number.isNaN(expiry.getTime()) && expiry < new Date()) {
      return "Expired";
    }
  }

  return permit?.status || "Unknown";
}

// Reusable dashboard statistic card.
function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>

          <p className="mt-2 text-3xl font-bold text-text-dark">{value}</p>

          <p className="mt-1 text-xs text-gray-500">{description}</p>
        </div>

        <div className="rounded-xl bg-lavender-calm/40 p-3">
          <Icon size={23} className="text-text-dark" />
        </div>
      </div>
    </div>
  );
}

export default function TodaDashboard() {
  const {
    routes = [],
    permits = [],
    disputes = [],
    loading = false,
    errors = {},
    refreshData,
  } = useTransport();

  // Permit statistics.
  const permitStats = useMemo(() => {
    const stats = {
      total: permits.length,
      active: 0,
      expired: 0,
      pending: 0,
      suspended: 0,
    };

    permits.forEach((permit) => {
      const status = getPermitStatus(permit).toLowerCase();

      if (status === "active") {
        stats.active += 1;
      } else if (status === "expired") {
        stats.expired += 1;
      } else if (status === "pending") {
        stats.pending += 1;
      } else if (status === "suspended") {
        stats.suspended += 1;
      }
    });

    return stats;
  }, [permits]);

  // Dispute statistics.
  const disputeStats = useMemo(() => {
    return {
      total: disputes.length,

      pending: disputes.filter((dispute) =>
        String(dispute.status || "")
          .toLowerCase()
          .includes("pending"),
      ).length,

      resolved: disputes.filter((dispute) =>
        String(dispute.status || "")
          .toLowerCase()
          .includes("resolved"),
      ).length,
    };
  }, [disputes]);

  return (
    <div className="min-h-screen bg-bg-soft p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Dashboard Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              BaoTrack Management
            </p>

            <h1 className="mt-1 text-3xl font-bold text-text-dark">
              TODA Dashboard
            </h1>

            <p className="mt-2 text-gray-600">
              Monitor franchise permits and review reported transportation
              disputes.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshData}
            disabled={loading || !refreshData}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-text-dark px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh Data
          </button>
        </div>

        {/* Loading Message */}
        {loading && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
            Loading TODA records...
          </div>
        )}

        {/* API Errors */}
        {Object.values(errors).some(Boolean) && (
          <div className="flex gap-3 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
            <AlertCircle size={20} className="shrink-0" />

            <div>
              <p className="font-semibold">Some records could not be loaded.</p>

              <p className="mt-1">
                Check your API permissions and backend routes. Available records
                are still displayed below.
              </p>
            </div>
          </div>
        )}

        {/* Permit Overview */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <FileText size={20} className="text-text-dark" />

            <h2 className="text-xl font-bold text-text-dark">
              Permit Overview
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Permits"
              value={permitStats.total}
              description="All registered permit records"
              icon={FileText}
            />

            <StatCard
              title="Active Permits"
              value={permitStats.active}
              description="Currently active records"
              icon={ShieldCheck}
            />

            <StatCard
              title="Expired Permits"
              value={permitStats.expired}
              description="Permits requiring attention"
              icon={ShieldAlert}
            />

            <StatCard
              title="Pending Permits"
              value={permitStats.pending}
              description="Awaiting review or approval"
              icon={Clock}
            />
          </div>
        </section>

        {/* Permit Tracker */}
        <section>
          <PermitTracker
            permits={permits}
            loading={loading}
            error={errors?.permits}
            onRefresh={refreshData}
          />
        </section>

        {/* Dispute Overview */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <AlertCircle size={20} className="text-text-dark" />

            <h2 className="text-xl font-bold text-text-dark">
              Dispute Overview
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Total Disputes"
              value={disputeStats.total}
              description="All reported disputes"
              icon={FileText}
            />

            <StatCard
              title="Pending Disputes"
              value={disputeStats.pending}
              description="Awaiting review"
              icon={Clock}
            />

            <StatCard
              title="Resolved Disputes"
              value={disputeStats.resolved}
              description="Marked as resolved"
              icon={BadgeCheck}
            />
          </div>
        </section>

        {/* Dispute Queue */}
        <section>
          <DisputeQueue
            disputes={disputes}
            routes={routes}
            loading={loading}
            error={errors?.disputes}
            onRefresh={refreshData}
          />
        </section>

        {/* Footer */}
        <p className="pb-4 text-center text-xs text-gray-400">
          BaoTrack · TODA Management Dashboard
        </p>
      </div>
    </div>
  );
}
