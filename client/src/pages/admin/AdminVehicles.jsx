import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Bus, UserRound, MapPin, Save } from "lucide-react";

import vehicleService from "../../services/vehicleService";
import userService from "../../services/userService";

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [selectedDrivers, setSelectedDrivers] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [vehicleData, driverResponse] = await Promise.all([
        vehicleService.getAll(),
        userService.getUsers({ role: "driver", status: "active" }),
      ]);

      const activeDrivers = driverResponse?.users || [];

      setVehicles(vehicleData);
      setDrivers(activeDrivers);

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

  const handleDriverChange = (vehicleId, driverId) => {
    setSelectedDrivers((previous) => ({
      ...previous,
      [vehicleId]: driverId,
    }));

    setSuccess("");
    setError("");
  };

  const handleAssignDriver = async (vehicleId) => {
    try {
      setSavingId(vehicleId);
      setError("");
      setSuccess("");

      const selectedDriverId = selectedDrivers[vehicleId];

      await vehicleService.update(vehicleId, {
        driver_user_id: selectedDriverId
          ? Number(selectedDriverId)
          : null,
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
            View registered vehicles and assign active driver accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Bus size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Registered Vehicles</p>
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
              <p className="text-sm text-slate-500">Active Driver Accounts</p>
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

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-5">
          <h3 className="font-bold text-slate-800">
            Registered Vehicles
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Assign one active driver account to each vehicle.
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading vehicle information...
          </div>
        ) : vehicles.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No registered vehicles found.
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
                {vehicles.map((vehicle) => (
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
                          handleDriverChange(vehicle.id, event.target.value)
                        }
                        className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      >
                        <option value="">Unassigned</option>

                        {drivers.map((driver) => (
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
