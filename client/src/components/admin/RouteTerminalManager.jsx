import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Route,
  MapPin,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Users,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EMPTY_FORM = {
  origin_barangay: "",
  destination_barangay: "",
  toda_group_id: "",
  travel_time_min: "",
  operating_hours: "",
};

async function parseResponse(response) {
  return response.json().catch(() => ({}));
}

export default function RouteTerminalManager() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState("");
  const [selectedToda, setSelectedToda] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/routes`, {
        method: "GET",
        credentials: "include",
      });

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to load routes.");
      }

      setRoutes(
        Array.isArray(data)
          ? data
          : data.routes || []
      );
    } catch (err) {
      setError(err.message || "Failed to load routes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const todaGroups = useMemo(
    () =>
      [
        ...new Set(
          routes
            .map((route) => route.toda_group_id)
            .filter(
              (group) =>
                group !== null &&
                group !== undefined &&
                group !== ""
            )
        ),
      ].sort((a, b) => Number(a) - Number(b)),
    [routes]
  );

  const filteredRoutes = useMemo(() => {
    return routes.filter((route) => {
      const routeName =
        `${route.origin_barangay} ${route.destination_barangay}`;

      const matchesSearch = routeName
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesToda =
        selectedToda === "all" ||
        String(route.toda_group_id) === selectedToda;

      return matchesSearch && matchesToda;
    });
  }, [routes, search, selectedToda]);

  const openAddModal = () => {
    setEditingRoute(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (route) => {
    setEditingRoute(route);

    setForm({
      origin_barangay: route.origin_barangay || "",
      destination_barangay: route.destination_barangay || "",
      toda_group_id:
        route.toda_group_id == null
          ? ""
          : String(route.toda_group_id),
      travel_time_min: String(route.travel_time_min ?? ""),
      operating_hours: route.operating_hours || "",
    });

    setError("");
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!form.origin_barangay.trim()) {
      return "Origin barangay is required.";
    }

    if (!form.destination_barangay.trim()) {
      return "Destination barangay is required.";
    }

    if (
      !Number.isInteger(Number(form.travel_time_min)) ||
      Number(form.travel_time_min) <= 0
    ) {
      return "Travel time must be a positive whole number.";
    }

    if (
      form.toda_group_id !== "" &&
      (!Number.isInteger(Number(form.toda_group_id)) ||
        Number(form.toda_group_id) <= 0)
    ) {
      return "TODA group ID must be a positive whole number.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        origin_barangay: form.origin_barangay.trim(),
        destination_barangay: form.destination_barangay.trim(),
        toda_group_id:
          form.toda_group_id === ""
            ? null
            : Number(form.toda_group_id),
        travel_time_min: Number(form.travel_time_min),
        operating_hours: form.operating_hours.trim() || null,
      };

      const url = editingRoute
        ? `${API_URL}/routes/${editingRoute.id}`
        : `${API_URL}/routes`;

      const response = await fetch(url, {
        method: editingRoute ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to save route.");
      }

      setShowModal(false);
      setEditingRoute(null);
      setForm(EMPTY_FORM);

      setSuccess(
        editingRoute
          ? "Route updated successfully."
          : "Route created successfully."
      );

      await fetchRoutes();
    } catch (err) {
      setError(err.message || "Failed to save route.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/routes/${deleteId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete route.");
      }

      setDeleteId(null);
      setSuccess("Route deleted successfully.");

      await fetchRoutes();
    } catch (err) {
      setError(err.message || "Failed to delete route.");
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  const dismissMessages = () => {
    setError("");
    setSuccess("");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Route size={18} />
              <span>Transportation Management</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
              Routes and Terminals
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage transportation routes and view terminal
              management availability.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchRoutes}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Add Route
            </button>
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button
              onClick={dismissMessages}
              className="ml-auto"
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} />
            <span>{success}</span>
            <button
              onClick={dismissMessages}
              className="ml-auto"
              aria-label="Dismiss success"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Registered Routes
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {routes.length}
                </h2>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Route size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  TODA Groups
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {todaGroups.length}
                </h2>
              </div>

              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Users size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* Terminal API notice */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 text-amber-600" size={22} />

            <div>
              <h2 className="font-semibold text-amber-900">
                Terminal Management
              </h2>

              <p className="mt-1 text-sm text-amber-800">
                Your backend has a Terminal model, but it does not
                currently register terminal API endpoints. Terminal
                creation, editing, and deletion will be connected
                after the backend terminal routes and controller
                are added.
              </p>
            </div>
          </div>
        </div>

        {/* Search and filter */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search origin or destination..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={selectedToda}
              onChange={(event) =>
                setSelectedToda(event.target.value)
              }
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 md:w-64"
            >
              <option value="all">All TODA Groups</option>

              {todaGroups.map((group) => (
                <option key={group} value={String(group)}>
                  TODA Group {group}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Routes table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-semibold text-slate-800">
              Registered Routes
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filteredRoutes.length} route records found
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-3 text-sm text-slate-500">
                Loading routes...
              </p>
            </div>
          ) : filteredRoutes.length === 0 ? (
            <div className="py-16 text-center">
              <Route
                size={40}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-3 font-semibold text-slate-700">
                No routes found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Add a route or change your search filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Route</th>
                    <th className="px-5 py-4">TODA Group</th>
                    <th className="px-5 py-4">Travel Time</th>
                    <th className="px-5 py-4">Operating Hours</th>
                    <th className="px-5 py-4 text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRoutes.map((route) => (
                    <tr
                      key={route.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {route.origin_barangay}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          to {route.destination_barangay}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {route.toda_group_id
                          ? `Group ${route.toda_group_id}`
                          : "Unassigned"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-2">
                          <Clock
                            size={15}
                            className="text-slate-400"
                          />
                          {route.travel_time_min} minutes
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {route.operating_hours || "Not specified"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => openEditModal(route)}
                            title="Edit route"
                            aria-label="Edit route"
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => setDeleteId(route.id)}
                            title="Delete route"
                            aria-label="Delete route"
                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingRoute ? "Edit Route" : "Add New Route"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Enter the route information.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 p-5"
            >
              <div>
                <label
                  htmlFor="origin_barangay"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Origin Barangay
                </label>

                <input
                  id="origin_barangay"
                  name="origin_barangay"
                  value={form.origin_barangay}
                  onChange={handleChange}
                  maxLength={150}
                  required
                  disabled={saving}
                  placeholder="Enter origin barangay"
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="destination_barangay"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Destination Barangay
                </label>

                <input
                  id="destination_barangay"
                  name="destination_barangay"
                  value={form.destination_barangay}
                  onChange={handleChange}
                  maxLength={150}
                  required
                  disabled={saving}
                  placeholder="Enter destination barangay"
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="toda_group_id"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  TODA Group ID (optional)
                </label>

                <input
                  id="toda_group_id"
                  name="toda_group_id"
                  type="number"
                  min="1"
                  step="1"
                  value={form.toda_group_id}
                  onChange={handleChange}
                  disabled={saving}
                  placeholder="Enter TODA group ID"
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="travel_time_min"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Travel Time (minutes)
                </label>

                <input
                  id="travel_time_min"
                  name="travel_time_min"
                  type="number"
                  min="1"
                  step="1"
                  value={form.travel_time_min}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  placeholder="Enter estimated travel time"
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="operating_hours"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Operating Hours
                </label>

                <input
                  id="operating_hours"
                  name="operating_hours"
                  value={form.operating_hours}
                  onChange={handleChange}
                  maxLength={255}
                  disabled={saving}
                  placeholder="Example: 6:00 AM - 6:00 PM"
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  className="flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingRoute
                      ? "Update Route"
                      : "Save Route"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={23} />
            </div>

            <h2 className="mt-4 text-center text-lg font-bold text-slate-800">
              Delete Route?
            </h2>

            <p className="mt-2 text-center text-sm text-slate-500">
              Are you sure you want to delete this route? Other
              records may depend on it.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}