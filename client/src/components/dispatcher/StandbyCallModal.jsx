import { useEffect, useState } from "react";
import {
  X,
  Megaphone,
  Bus,
  MapPin,
  Users,
  CheckCircle,
  AlertCircle,
  Clock,
} from "lucide-react";

export default function StandbyCallModal({
  isOpen,
  onClose,
  routes = [],
  onConfirm,
}) {
  const [routeId, setRouteId] = useState("");
  const [unitCount, setUnitCount] = useState("1");
  const [announcement, setAnnouncement] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setRouteId("");
      setUnitCount("1");
      setAnnouncement("");
      setError("");
      setSuccess(false);
      setSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getRouteId = (route) => route?._id ?? route?.id ?? "";

  const selectedRoute = routes.find(
    (route) => String(getRouteId(route)) === String(routeId)
  );

  const handleClose = () => {
    if (submitting) return;
    onClose?.();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess(false);

    if (!routeId) {
      setError("Please select a route.");
      return;
    }

    const units = Number(unitCount);

    if (!Number.isInteger(units) || units < 1) {
      setError("Please enter a valid number of available units.");
      return;
    }

    const payload = {
      route_id: routeId,
      unit_count: units,
      announcement: announcement.trim(),
      created_at: new Date().toISOString(),
    };

    try {
      setSubmitting(true);

      if (onConfirm) {
        await onConfirm(payload);
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err?.message || "Unable to process the standby call."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="standby-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lavender-calm">
              <Megaphone size={22} className="text-text-dark" />
            </div>

            <div>
              <h2
                id="standby-modal-title"
                className="text-lg font-bold text-text-dark"
              >
                Standby Vehicle Call
              </h2>

              <p className="text-xs text-gray-500">
                Prepare a vehicle standby announcement
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
            >
              <CheckCircle size={18} className="mt-0.5 shrink-0" />
              Standby call processed successfully.
            </div>
          )}

          {/* Route */}
          <div>
            <label
              htmlFor="standby-route"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Select Route <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <MapPin
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                id="standby-route"
                value={routeId}
                onChange={(event) => setRouteId(event.target.value)}
                required
                disabled={submitting || success}
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-text-dark focus:ring-2 focus:ring-lavender-calm disabled:bg-gray-100"
              >
                <option value="">Choose a route</option>

                {routes.map((route) => {
                  const id = getRouteId(route);

                  if (!id) return null;

                  return (
                    <option key={id} value={id}>
                      {route.origin_barangay || "Unknown"} →{" "}
                      {route.destination_barangay || "Unknown"}
                    </option>
                  );
                })}
              </select>
            </div>

            {routes.length === 0 && (
              <p className="mt-2 text-xs text-orange-600">
                No routes are currently available.
              </p>
            )}
          </div>

          {/* Selected route */}
          {selectedRoute && (
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Selected Destination
              </p>

              <p className="text-sm font-semibold text-gray-700">
                {selectedRoute.origin_barangay} →{" "}
                {selectedRoute.destination_barangay}
              </p>

              {selectedRoute.operating_hours && (
                <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <Clock size={14} />
                  {selectedRoute.operating_hours}
                </p>
              )}
            </div>
          )}

          {/* Available units */}
          <div>
            <label
              htmlFor="standby-units"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Available Vehicles <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <Bus
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="standby-units"
                type="number"
                min="1"
                step="1"
                value={unitCount}
                onChange={(event) => setUnitCount(event.target.value)}
                disabled={submitting || success}
                required
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-text-dark focus:ring-2 focus:ring-lavender-calm disabled:bg-gray-100"
              />
            </div>
          </div>

          {/* Announcement */}
          <div>
            <label
              htmlFor="standby-announcement"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Announcement Message
              <span className="ml-1 font-normal text-gray-400">
                (Optional)
              </span>
            </label>

            <textarea
              id="standby-announcement"
              rows={3}
              maxLength={500}
              value={announcement}
              onChange={(event) =>
                setAnnouncement(event.target.value)
              }
              disabled={submitting || success}
              placeholder="Example: Passengers waiting for this route may proceed to the loading area."
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-text-dark focus:ring-2 focus:ring-lavender-calm disabled:bg-gray-100"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {announcement.length}/500 characters
            </p>
          </div>

          {/* Preview */}
          {selectedRoute && (
            <div className="rounded-xl border border-lavender-calm bg-lavender-calm/20 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-text-dark">
                <Megaphone size={17} />
                Announcement Preview
              </div>

              <p className="text-sm leading-relaxed text-gray-700">
                Attention passengers! {unitCount || 0} vehicle(s) are
                available for the route from{" "}
                <strong>
                  {selectedRoute.origin_barangay}
                </strong>{" "}
                to{" "}
                <strong>
                  {selectedRoute.destination_barangay}
                </strong>
                .
              </p>

              {announcement.trim() && (
                <p className="mt-2 text-sm text-gray-600">
                  {announcement.trim()}
                </p>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              {success ? "Close" : "Cancel"}
            </button>

            {success ? (
              <button
                type="button"
                onClick={() => {
                  setRouteId("");
                  setUnitCount("1");
                  setAnnouncement("");
                  setSuccess(false);
                  setError("");
                }}
                className="rounded-xl bg-text-dark px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Create Another Call
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting || routes.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-text-dark px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  "Processing..."
                ) : (
                  <>
                    <Megaphone size={17} />
                    Process Standby Call
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
