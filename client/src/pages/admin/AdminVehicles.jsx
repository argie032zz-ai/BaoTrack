import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Bus,
  UserRound,
  MapPin,
  Save,
  Plus,
  X,
} from "lucide-react";

import vehicleService from "../../services/vehicleService";
import userService from "../../services/userService";
import { apiRequest } from "../../services/apiClient";

const EMPTY_FORM = {
  plate_number: "",
  driver_user_id: "",
  terminal_id: "",
};

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [terminals, setTerminals] = useState([]);
  const [selectedDrivers, setSelectedDrivers] = useState({});

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [vehicleData, driverResponse, terminalResponse] =
        await Promise.all([
          vehicleService.getAll(),
          userService.getUsers({
            role: "driver",
            status: "active",
          }),
          apiRequest("/terminals"),
        ]);

      const activeDrivers = driverResponse?.users || [];
      const terminalList =
        terminalResponse?.terminals ||
        terminalResponse?.data?.terminals ||
        [];

      setVehicles(vehicleData);
      setDrivers(activeDrivers);
      setTerminals(terminalList);

      const selections = {};

      vehicleData.forEach((vehicle) => {
        selections[vehicle.id] =
          vehicle.driver_user_id?.toString() || "";
      });

      setSelectedDrivers(selections);
    } catch (err) {
      setError(err.message || "Failed to load vehicle information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const assignedDriverIds = useMemo(
    () =>
      vehicles
        .map((vehicle) => Number(vehicle.driver_user_id))
        .filter(Boolean),
    [vehicles]
  );

  const availableDrivers = useMemo(
    () =>
      drivers.filter(
        (driver) => !assignedDriverIds.includes(Number(driver.id))
      ),
    [drivers, assignedDriverIds]
  );

  const handleDriverChange = (vehicleId, driverId) => {
    setSelectedDrivers((previous) => ({
      ...previous,
      [vehicleId]: driverId,
    }));

    setSuccess("");
    setError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleRegisterVehicle = async (event) => {
    event.preventDefault();

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const selectedDriver = drivers.find(
        (driver) =>
          Number(driver.id) === Number(form.driver_user_id)
      );

      if (!selectedDriver) {
        setError("Please select an active driver account.");
        return;
      }

      if (!form.terminal_id) {
        setError("Please select a terminal.");
        return;
      }

      await vehicleService.create({
        plate_number: form.plate_number.trim(),
        driver_name: selectedDriver.name,
        driver_user_id: Number(form.driver_user_id),
        terminal_id: Number(form.terminal_id),
      });

      setForm(EMPTY_FORM);
      setShowForm(false);
      setSuccess("Vehicle registered successfully.");

      await loadData();
    } catch (err) {
      setError(err.message || "Failed to register vehicle.");
    } finally {
      setCreating(false);
    }
  };

  const handleAssignDriver = async (vehicleId) => {
    try {
      setSavingId(vehicleId);
      setError("");
      setSuccess("");

      const selectedDriverId = selectedDrivers[vehicleId];

      const selectedDriver = drivers.find(
        (driver) =>
          Number(driver.id) === Number(selectedDriverId)
      );

      await vehicleService.update(vehicleId, {
        driver_user_id: selectedDriverId
          ? Number(selectedDriverId)
          : null,
        ...(selectedDriver
          ? { driver_name: selectedDriver.name }
          : {}),
      });

      setSuccess("Vehicle driver assignment updated successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to update driver assignment.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Vehicle Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Register vehicles, assign active drivers, and manage terminal assignments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setShowForm((previous) => !previous);
              setError("");
              setSuccess("");
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {showForm ? <X size={16} /> : <Plus size={16} />}
            {showForm ? "Close Form" : "Register Vehicle"}
          </button>

          <button
            type="button"
            onClick={loadData}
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
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Bus size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Registered Vehicles
              </p>
              <p className="text-2xl font-bold text-slate-800">
                {vehicles.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <UserRound size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Active Driver Accounts
              </p>
              <p className="text-2xl font-bold text-slate-800">
                {drivers.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {showForm && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-800">
              Register New Vehicle
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Register a vehicle together with its assigned driver and terminal.
            </p>
          </div>

          <form onSubmit={handleRegisterVehicle} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="plate_number"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Plate Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="plate_number"
                  name="plate_number"
                  type="text"
                  value={form.plate_number}
                  onChange={handleFormChange}
                  maxLength={30}
                  required
                  placeholder="e.g. ABC-1234"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label
                  htmlFor="driver_user_id"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Assigned Driver <span className="text-red-500">*</span>
                </label>
                <select
                  id="driver_user_id"
                  name="driver_user_id"
                  value={form.driver_user_id}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">Select an active driver</option>
                  {availableDrivers.map((driver) => (
                    <option key={driver.id} value={driver.id}>
                      {driver.name} ({driver.email})
                    </option>
                  ))}
                </select>
                {availableDrivers.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    No unassigned active drivers are available.
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="terminal_id"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Assigned Terminal <span className="text-red-500">*</span>
                </label>
                <select
                  id="terminal_id"
                  name="terminal_id"
                  value={form.terminal_id}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">Select a terminal</option>
                  {terminals.map((terminal) => (
                    <option key={terminal.id} value={terminal.id}>
                      {terminal.name} — {terminal.location}
                    </option>
                  ))}
                </select>
                {terminals.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    No terminals found. Register a terminal first under Routes & Terminals.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setForm(EMPTY_FORM);
                  setError("");
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  creating ||
                  loading ||
                  availableDrivers.length === 0 ||
                  terminals.length === 0
                }
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={16} />
                {creating ? "Registering..." : "Register Vehicle"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-5">
          <h3 className="font-bold text-slate-800">
            Registered Vehicles
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Each vehicle is linked to one driver account and its assigned terminal.
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading vehicle information...
          </div>
        ) : vehicles.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <Bus size={32} className="mx-auto mb-3 text-slate-300" />
            No registered vehicles found. Use Register Vehicle to add your first vehicle.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Vehicle</th>
                  <th className="px-5 py-4">Terminal</th>
                  <th className="px-5 py-4">Assigned Driver</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {vehicles.map((vehicle) => {
                  const assignedToAnotherVehicle = drivers.filter(
                    (driver) =>
                      assignedDriverIds.includes(Number(driver.id)) &&
                      Number(driver.id) !== Number(vehicle.driver_user_id)
                  );

                  const currentDriver = drivers.find(
                    (driver) =>
                      Number(driver.id) === Number(vehicle.driver_user_id)
                  );

                  const driverOptions = [
                    ...availableDrivers,
                    ...(currentDriver ? [currentDriver] : []),
                  ];

                  return (
                    <tr key={vehicle.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {vehicle.plate_number}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Vehicle ID: {vehicle.id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <MapPin size={15} />
                          {vehicle.terminal?.name || "Not assigned"}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={selectedDrivers[vehicle.id] ?? ""}
                          onChange={(event) =>
                            handleDriverChange(
                              vehicle.id,
                              event.target.value
                            )
                          }
                          className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                        >
                          <option value="">Unassigned</option>
                          {driverOptions.map((driver) => (
                            <option
                              key={driver.id}
                              value={driver.id.toString()}
                            >
                              {driver.name} ({driver.email})
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleAssignDriver(vehicle.id)}
                          disabled={savingId === vehicle.id}
                          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Save size={14} />
                          {savingId === vehicle.id ? "Saving..." : "Save"}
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
    </div>
  );
}
