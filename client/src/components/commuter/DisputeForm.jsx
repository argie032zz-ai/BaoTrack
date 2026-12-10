import { useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle,
  ImagePlus,
  LoaderCircle,
  Send,
  X,
} from "lucide-react";

import disputeService from "../../services/disputeService";

export default function DisputeForm({
  routes = [],
  onSuccess,
  onCancel,
}) {
  const [form, setForm] = useState({
    route_id: "",
    description: "",
  });

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getRouteId = (route) => route?._id ?? route?.id ?? "";

  const getRouteName = (route) => {
    const origin = route?.origin_barangay || "Unknown origin";
    const destination =
      route?.destination_barangay || "Unknown destination";

    return `${origin} → ${destination}`;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handlePhotoChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setPhoto(selectedFile);
    setPhotoPreview(URL.createObjectURL(selectedFile));
    setError("");
  };

  const removePhoto = () => {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setPhoto(null);
    setPhotoPreview("");

    const fileInput = document.getElementById("dispute-photo");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.route_id) {
      setError("Please select a route.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please describe the issue.");
      return;
    }

    if (form.description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }

    const formData = new FormData();

    formData.append("route_id", form.route_id);
    formData.append("description", form.description.trim());

    if (photo) {
      formData.append("photo", photo);
    }

    try {
      setLoading(true);

      await disputeService.create(formData);

      setSuccess("Your dispute has been submitted successfully.");

      setForm({
        route_id: "",
        description: "",
      });

      removePhoto();

      if (onSuccess) {
        await onSuccess();
      }
    } catch (err) {
      setError(
        err?.message || "Failed to submit your dispute. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold text-text-dark">
          Report a Transportation Issue
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Submit a complaint or report an issue involving a route or
          transportation service.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          <CheckCircle size={18} className="mt-0.5 shrink-0" />
          <p>{success}</p>
        </div>
      )}

      <div className="space-y-5">
        {/* Route selection */}
        <div>
          <label
            htmlFor="dispute-route"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Affected Route <span className="text-red-500">*</span>
          </label>

          <select
            id="dispute-route"
            name="route_id"
            value={form.route_id}
            onChange={handleChange}
            disabled={loading}
            required
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-text-dark focus:ring-2 focus:ring-lavender-calm disabled:bg-gray-100"
          >
            <option value="">Select a route</option>

            {routes.map((route) => {
              const routeId = getRouteId(route);

              if (!routeId) return null;

              return (
                <option key={routeId} value={routeId}>
                  {getRouteName(route)}
                </option>
              );
            })}
          </select>

          {routes.length === 0 && (
            <p className="mt-2 text-xs text-orange-600">
              No routes are currently available.
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="dispute-description"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Description <span className="text-red-500">*</span>
          </label>

          <textarea
            id="dispute-description"
            name="description"
            rows={5}
            value={form.description}
            onChange={handleChange}
            disabled={loading}
            maxLength={2000}
            required
            placeholder="Describe what happened, where it occurred, and any other important details..."
            className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-text-dark focus:ring-2 focus:ring-lavender-calm disabled:bg-gray-100"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {form.description.length}/2000 characters
          </p>
        </div>

        {/* Photo attachment */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Photo Evidence <span className="font-normal text-gray-400">(Optional)</span>
          </label>

          {photoPreview ? (
            <div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-gray-200">
              <img
                src={photoPreview}
                alt="Selected dispute evidence"
                className="max-h-64 w-full object-cover"
              />

              <button
                type="button"
                onClick={removePhoto}
                disabled={loading}
                aria-label="Remove selected photo"
                className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow transition hover:bg-red-50"
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <label
              htmlFor="dispute-photo"
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center transition hover:border-text-dark hover:bg-lavender-calm/20"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-lavender-calm">
                <ImagePlus size={23} className="text-text-dark" />
              </div>

              <p className="text-sm font-semibold text-gray-700">
                Upload a photo
              </p>

              <p className="mt-1 text-xs text-gray-500">
                JPG, PNG, or other image formats up to 5 MB
              </p>

              <span className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-text-dark shadow-sm">
                <Camera size={15} />
                Browse files
              </span>
            </label>
          )}

          <input
            id="dispute-photo"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            disabled={loading}
            className="sr-only"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={loading || routes.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-text-dark px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send size={17} />
              Submit Report
            </>
          )}
        </button>
      </div>
    </form>
  );
}
