import { useMemo, useState } from "react";
import {
  AlertTriangle,
  RefreshCw,
  Search,
  Eye,
  X,
  Image as ImageIcon,
} from "lucide-react";

import { useTransport } from "../../context/TransportContext";
import { apiRequest } from "../../services/apiClient";

function getId(value) {
  if (value && typeof value === "object") {
    return value.id ?? value._id ?? "";
  }

  return value ?? "";
}

function getRouteName(dispute, routes) {
  const routeId = getId(dispute.route_id);

  const route =
    dispute.route ||
    routes.find((item) => String(getId(item)) === String(routeId));

  if (route) {
    return `${route.origin_barangay || "Unknown"} - ${
      route.destination_barangay || "Unknown"
    }`;
  }

  return `Route ${routeId || "Unknown"}`;
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StatusBadge({ status }) {
  const normalized = String(status || "unknown").toLowerCase();

  const styles = {
    pending: "bg-amber-100 text-amber-700",
    resolved: "bg-blue-100 text-blue-700",
    rejected: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[normalized] || "bg-slate-100 text-slate-600"
      }`}
    >
      {normalized.charAt(0).toUpperCase() + normalized.slice(1)}
    </span>
  );
}

export default function AdminDisputes() {
  const { disputes = [], routes = [], refreshData } = useTransport();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const filteredDisputes = useMemo(() => {
    return [...disputes]
      .filter((dispute) => {
        const searchText = search.trim().toLowerCase();

        const matchesSearch =
          !searchText ||
          String(dispute.description || "")
            .toLowerCase()
            .includes(searchText) ||
          getRouteName(dispute, routes).toLowerCase().includes(searchText) ||
          String(dispute.reporter?.name || "")
            .toLowerCase()
            .includes(searchText);

        const matchesStatus =
          statusFilter === "all" ||
          String(dispute.status || "").toLowerCase() === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.created_at || b.createdAt || 0).getTime() -
          new Date(a.created_at || a.createdAt || 0).getTime(),
      );
  }, [disputes, routes, search, statusFilter]);

  const handleStatusUpdate = async (disputeId, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to mark this dispute as ${status}?`,
    );

    if (!confirmed) return;

    setUpdatingId(disputeId);
    setMessage("");
    setError("");

    try {
      await apiRequest(`/disputes/${disputeId}/status`, {
        method: "PATCH",
        body: { status },
      });

      await refreshData();

      setSelectedDispute(null);
      setMessage(`Dispute successfully marked as ${status}.`);
    } catch (err) {
      setError(err.message || "Failed to update dispute status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-emerald-600">
            <AlertTriangle size={18} />
            <span>BaoTrack Administration</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-800">
            Dispute Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review and manage reported transportation concerns.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshData}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Disputes",
            value: disputes.length,
            color: "text-slate-800",
          },
          {
            label: "Pending",
            value: disputes.filter((item) => item.status === "pending").length,
            color: "text-amber-600",
          },
          {
            label: "Resolved",
            value: disputes.filter((item) => item.status === "resolved").length,
            color: "text-blue-600",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className={`mt-2 text-3xl font-bold ${item.color}`}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Messages */}
      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search description, route, or reporter..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Dispute table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-semibold text-slate-800">
            Reported Transportation Concerns
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {filteredDisputes.length} records found
          </p>
        </div>

        {filteredDisputes.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No disputes found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Reporter</th>
                  <th className="px-5 py-3">Route</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDisputes.map((dispute) => {
                  const id = getId(dispute);

                  return (
                    <tr key={id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {formatDate(dispute.created_at || dispute.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {dispute.reporter?.name || "Unknown"}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {getRouteName(dispute, routes)}
                      </td>

                      <td className="max-w-xs px-5 py-4 text-slate-600">
                        <p className="truncate">
                          {dispute.description || "No description"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={dispute.status} />
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setSelectedDispute(dispute)}
                          className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <Eye size={15} />
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review modal */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-bold text-slate-800">Review Dispute</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Review the submitted transportation concern.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDispute(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close review"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Reporter
                </p>
                <p className="mt-1 text-sm text-slate-800">
                  {selectedDispute.reporter?.name || "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Route
                </p>
                <p className="mt-1 text-sm text-slate-800">
                  {getRouteName(selectedDispute, routes)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Date Submitted
                </p>
                <p className="mt-1 text-sm text-slate-800">
                  {formatDate(
                    selectedDispute.created_at || selectedDispute.createdAt,
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Description
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                  {selectedDispute.description || "No description"}
                </p>
              </div>

              {selectedDispute.photo_url && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase text-slate-400">
                    Uploaded Photo
                  </p>

                  <img
                    src={selectedDispute.photo_url}
                    alt="Dispute evidence submitted by commuter"
                    loading="lazy"
                    className="max-h-[400px] w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
                    onError={(event) => {
                      event.currentTarget.alt = "Unable to load dispute photo";
                    }}
                  />
                </div>
              )}

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs text-slate-400">Current status</p>
                  <div className="mt-2">
                    <StatusBadge status={selectedDispute.status} />
                  </div>
                </div>

                {selectedDispute.status === "pending" && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={updatingId === getId(selectedDispute)}
                      onClick={() =>
                        handleStatusUpdate(getId(selectedDispute), "resolved")
                      }
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      Resolve
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === getId(selectedDispute)}
                      onClick={() =>
                        handleStatusUpdate(getId(selectedDispute), "rejected")
                      }
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
