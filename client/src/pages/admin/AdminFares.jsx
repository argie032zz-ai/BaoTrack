import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Wallet,
} from "lucide-react";

import fareService from "../../services/fareService";
import routeService from "../../services/routeService";

const EMPTY_FORM = {
  route_id: "",
  regular: "",
  student: "",
  senior: "",
};

const formatPeso = (amount) =>
  `₱${Number(amount || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getRouteName = (route) => {
  if (!route) return "Unknown route";

  return `${route.origin_barangay || "Unknown"} → ${
    route.destination_barangay || "Unknown"
  }`;
};

export default function AdminFares() {
  const [fares, setFares] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingFare, setEditingFare] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [fareData, routeData] = await Promise.all([
        fareService.getAll(),
        routeService.getAll(),
      ]);

      setFares(Array.isArray(fareData) ? fareData : []);
      setRoutes(Array.isArray(routeData) ? routeData : []);
    } catch (err) {
      setError(err.message || "Unable to load fare and route records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const assignedRouteIds = useMemo(
    () => new Set(fares.map((fare) => Number(fare.route_id))),
    [fares]
  );

  const availableRoutes = useMemo(
    () =>
      routes.filter(
        (route) =>
          !assignedRouteIds.has(Number(route.id)) ||
          Number(route.id) === Number(editingFare?.route_id)
      ),
    [routes, assignedRouteIds, editingFare]
  );

  const openCreateForm = () => {
    setEditingFare(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (fare) => {
    setEditingFare(fare);
    setForm({
      route_id: String(fare.route_id),
      regular: String(fare.regular),
      student: String(fare.student),
      senior: String(fare.senior),
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingFare(null);
    setForm(EMPTY_FORM);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!editingFare && !form.route_id) {
      setError("Please select a route.");
      return;
    }

    const amounts = ["regular", "student", "senior"];

    for (const field of amounts) {
      const value = form[field];

      if (
        value === "" ||
        !Number.isFinite(Number(value)) ||
        Number(value) < 0 ||
        Number(value) > 100000
      ) {
        setError(
          `${field.charAt(0).toUpperCase() + field.slice(1)} fare must be between ₱0 and ₱100,000.`
        );
        return;
      }
    }

    const payload = {
      regular: Number(form.regular),
      student: Number(form.student),
      senior: Number(form.senior),
    };

    if (!editingFare) {
      payload.route_id = Number(form.route_id);
    }

    setSaving(true);

    try {
      if (editingFare) {
        await fareService.update(editingFare.id, payload);
        setSuccess("Fare record updated successfully.");
      } else {
        await fareService.create(payload);
        setSuccess("Fare record created successfully.");
      }

      setShowForm(false);
      setEditingFare(null);
      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save the fare record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (fare) => {
    const route = routes.find(
      (item) => Number(item.id) === Number(fare.route_id)
    );

    const confirmed = window.confirm(
      `Delete the fare record for ${getRouteName(route)}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await fareService.delete(fare.id);
      setSuccess("Fare record deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete the fare record.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Fare Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Set and manage regular, student, and senior citizen fares for
            transportation routes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            disabled={loading || availableRoutes.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={17} />
            Add Fare
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Fare Records</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">
            {fares.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Registered fare matrices
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Registered Routes</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">
            {routes.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Available transportation routes
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Routes Without Fares</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {Math.max(routes.length - fares.length, 0)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Routes that still need fare records
          </p>
        </div>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                {editingFare ? "Edit Fare Record" : "Add New Fare"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Enter the fare amounts for the selected route.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="fare-route"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Transportation Route
              </label>

              <select
                id="fare-route"
                name="route_id"
                value={form.route_id}
                onChange={handleChange}
                disabled={Boolean(editingFare) || saving}
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100"
              >
                <option value="">Select a route</option>
                {availableRoutes.map((route) => (
                  <option key={route.id} value={route.id}>
                    {getRouteName(route)}
                  </option>
                ))}
              </select>

              {!editingFare && availableRoutes.length === 0 && (
                <p className="mt-2 text-xs text-amber-600">
                  All registered routes already have fare records.
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { name: "regular", label: "Regular Fare" },
                { name: "student", label: "Student Fare" },
                { name: "senior", label: "Senior Citizen Fare" },
              ].map((item) => (
                <div key={item.name}>
                  <label
                    htmlFor={`fare-${item.name}`}
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    {item.label} (₱)
                  </label>

                  <input
                    id={`fare-${item.name}`}
                    name={item.name}
                    type="number"
                    min="0"
                    max="100000"
                    step="0.01"
                    required
                    value={form[item.name]}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || (!editingFare && availableRoutes.length === 0)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Save size={16} />
                {saving ? "Saving..." : editingFare ? "Save Changes" : "Save Fare"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-bold text-slate-800">Registered Fare Records</h3>
          <p className="mt-1 text-xs text-slate-500">
            Each route can have one fare record.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
            <RefreshCw size={17} className="animate-spin" />
            Loading fare records...
          </div>
        ) : fares.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <Wallet size={34} className="text-slate-300" />
            <p className="mt-3 font-semibold text-slate-700">
              No fare records found
            </p>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Add a fare record for your registered route so commuters can see
              the correct fare information.
            </p>
            {routes.length > 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Plus size={16} />
                Add First Fare
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Route</th>
                  <th className="px-5 py-4">Regular</th>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4">Senior</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {fares.map((fare) => {
                  const route = routes.find(
                    (item) => Number(item.id) === Number(fare.route_id)
                  );

                  return (
                    <tr key={fare.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {getRouteName(route)}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {formatPeso(fare.regular)}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {formatPeso(fare.student)}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {formatPeso(fare.senior)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(fare)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            title="Edit fare"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(fare)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                            title="Delete fare"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
