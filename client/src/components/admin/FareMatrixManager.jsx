import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  PhilippinePeso,
  Route,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Filter,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const emptyForm = {
  route_id: "",
  regular: "",
  student: "",
  senior: "",
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(Number(amount) || 0);
}

async function parseResponse(response) {
  return response.json().catch(() => ({}));
}

export default function FareMatrixManager() {
  const [fares, setFares] = useState([]);
  const [routes, setRoutes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState("");
  const [selectedToda, setSelectedToda] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingFare, setEditingFare] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  // Fetch routes and fares using session-cookie authentication.
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [routeResponse, fareResponse] = await Promise.all([
        fetch(`${API_URL}/routes`, {
          method: "GET",
          credentials: "include",
        }),
        fetch(`${API_URL}/fares`, {
          method: "GET",
          credentials: "include",
        }),
      ]);

      const routeData = await parseResponse(routeResponse);
      const fareData = await parseResponse(fareResponse);

      if (!routeResponse.ok) {
        throw new Error(
          routeData.message || "Unable to load routes."
        );
      }

      if (!fareResponse.ok) {
        throw new Error(
          fareData.message || "Unable to load fares."
        );
      }

      const routeList = Array.isArray(routeData)
        ? routeData
        : routeData.routes || [];

      const fareList = Array.isArray(fareData)
        ? fareData
        : fareData.fares || [];

      setRoutes(routeList);
      setFares(fareList);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Get unique TODA groups.
  const todaGroups = useMemo(() => {
    return [
      ...new Set(
        routes
          .map((route) => route.toda_group_id)
          .filter(
            (group) => group !== null && group !== undefined && group !== ""
          )
      ),
    ];
  }, [routes]);

  // Filter fares.
  const filteredFares = useMemo(() => {
    return fares.filter((fare) => {
      const route = routes.find(
        (item) => Number(item.id) === Number(fare.route_id)
      );

      if (!route) return false;

      const origin = route.origin_barangay || "";
      const destination = route.destination_barangay || "";

      const searchMatch =
        `${origin} ${destination}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const todaMatch =
        selectedToda === "all" ||
        String(route.toda_group_id) === selectedToda;

      return searchMatch && todaMatch;
    });
  }, [fares, routes, search, selectedToda]);

  // Open add modal.
  const handleAdd = () => {
    setEditingFare(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  // Open edit modal.
  const handleEdit = (fare) => {
    setEditingFare(fare);

    setForm({
      route_id: String(fare.route_id),
      regular: String(fare.regular),
      student: String(fare.student),
      senior: String(fare.senior),
    });

    setError("");
    setShowModal(true);
  };

  // Update form.
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validate form.
  const validateForm = () => {
    if (!form.route_id) {
      return "Please select a route.";
    }

    if (
      form.regular === "" ||
      form.student === "" ||
      form.senior === ""
    ) {
      return "Please complete all fare fields.";
    }

    const amounts = [
      Number(form.regular),
      Number(form.student),
      Number(form.senior),
    ];

    if (
      amounts.some(
        (amount) => !Number.isFinite(amount) || amount < 0
      )
    ) {
      return "Fares must be valid non-negative amounts.";
    }

    if (amounts.some((amount) => amount > 100000)) {
      return "Fare amount is too large.";
    }

    return "";
  };

  // Add or update fare.
  const handleSubmit = async (e) => {
    e.preventDefault();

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
        route_id: Number(form.route_id),
        regular: Number(form.regular),
        student: Number(form.student),
        senior: Number(form.senior),
      };

      const url = editingFare
        ? `${API_URL}/fares/${editingFare.id}`
        : `${API_URL}/fares`;

      const response = await fetch(url, {
        method: editingFare ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to save fare."
        );
      }

      const wasEditing = Boolean(editingFare);

      setShowModal(false);
      setForm(emptyForm);
      setEditingFare(null);

      setSuccess(
        wasEditing
          ? "Fare updated successfully."
          : "Fare added successfully."
      );

      await fetchData();
    } catch (err) {
      setError(err.message || "Failed to save fare.");
    } finally {
      setSaving(false);
    }
  };

  // Delete fare.
  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/fares/${deleteId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to delete fare."
        );
      }

      setDeleteId(null);
      setSuccess("Fare deleted successfully.");

      await fetchData();
    } catch (err) {
      setError(err.message || "Failed to delete fare.");
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  // Statistics.
  const totalFares = fares.length;

  const averageFare = totalFares
    ? fares.reduce(
        (total, fare) => total + Number(fare.regular || 0),
        0
      ) / totalFares
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Route size={17} />
              <span>Transportation Management</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
              Fare Matrix Manager
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage transportation fares for all registered routes.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={handleAdd}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <Plus size={18} />
              Add Fare
            </button>
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />

            <span>{error}</span>

            <button
              onClick={() => setError("")}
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
              onClick={() => setSuccess("")}
              className="ml-auto"
              aria-label="Dismiss success message"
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
                  Total Fare Records
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {totalFares}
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
                  Average Regular Fare
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {formatCurrency(averageFare)}
                </h2>
              </div>

              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <PhilippinePeso size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={19}
              />

              <input
                type="text"
                placeholder="Search origin or destination..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="relative md:w-64">
              <Filter
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={17}
              />

              <select
                value={selectedToda}
                onChange={(e) => setSelectedToda(e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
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
        </div>

        {/* Fare Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold text-slate-800">
                Registered Fare Matrix
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {filteredFares.length} records found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

              <p className="mt-3 text-sm text-slate-500">
                Loading fare records...
              </p>
            </div>
          ) : filteredFares.length === 0 ? (
            <div className="py-16 text-center">
              <Route
                size={40}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-3 font-semibold text-slate-700">
                No fare records found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Add a fare record or change your search filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Route</th>
                    <th className="px-5 py-4">TODA Group</th>
                    <th className="px-5 py-4">Regular</th>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Senior</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredFares.map((fare) => {
                    const route = routes.find(
                      (item) =>
                        Number(item.id) === Number(fare.route_id)
                    );

                    if (!route) return null;

                    return (
                      <tr
                        key={fare.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-800">
                            {route.origin_barangay}
                          </div>

                          <div className="mt-1 text-xs text-slate-500">
                            to {route.destination_barangay}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {route.toda_group_id
                            ? `Group ${route.toda_group_id}`
                            : "Unassigned"}
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-800">
                          {formatCurrency(fare.regular)}
                        </td>

                        <td className="px-5 py-4 text-green-700">
                          {formatCurrency(fare.student)}
                        </td>

                        <td className="px-5 py-4 text-green-700">
                          {formatCurrency(fare.senior)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleEdit(fare)}
                              title="Edit fare"
                              aria-label="Edit fare"
                              className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              onClick={() => setDeleteId(fare.id)}
                              title="Delete fare"
                              aria-label="Delete fare"
                              className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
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

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingFare ? "Edit Fare" : "Add New Fare"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Enter the fare details for this route.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">

              {/* Route */}
              <div>
                <label
                  htmlFor="route_id"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Select Route
                </label>

                <select
                  id="route_id"
                  name="route_id"
                  value={form.route_id}
                  onChange={handleChange}
                  disabled={Boolean(editingFare) || saving}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                >
                  <option value="">Choose a route</option>

                  {routes.map((route) => (
                    <option
                      key={route.id}
                      value={route.id}
                    >
                      {route.origin_barangay} - {route.destination_barangay}
                    </option>
                  ))}
                </select>

                {editingFare && (
                  <p className="mt-1 text-xs text-slate-400">
                    Route assignment cannot be changed when editing.
                  </p>
                )}
              </div>

              {/* Regular Fare */}
              <div>
                <label
                  htmlFor="regular"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Regular Fare (₱)
                </label>

                <input
                  id="regular"
                  type="number"
                  name="regular"
                  min="0"
                  max="100000"
                  step="0.01"
                  value={form.regular}
                  onChange={handleChange}
                  placeholder="Enter regular fare"
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* Student Fare */}
              <div>
                <label
                  htmlFor="student"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Student Fare (₱)
                </label>

                <input
                  id="student"
                  type="number"
                  name="student"
                  min="0"
                  max="100000"
                  step="0.01"
                  value={form.student}
                  onChange={handleChange}
                  placeholder="Enter student fare"
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* Senior Fare */}
              <div>
                <label
                  htmlFor="senior"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Senior Citizen Fare (₱)
                </label>

                <input
                  id="senior"
                  type="number"
                  name="senior"
                  min="0"
                  max="100000"
                  step="0.01"
                  value={form.senior}
                  onChange={handleChange}
                  placeholder="Enter senior fare"
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  className="flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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
                    : editingFare
                    ? "Update Fare"
                    : "Save Fare"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={23} />
            </div>

            <h2 className="mt-4 text-center text-lg font-bold text-slate-800">
              Delete Fare Record?
            </h2>

            <p className="mt-2 text-center text-sm text-slate-500">
              Are you sure you want to delete this fare record?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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
