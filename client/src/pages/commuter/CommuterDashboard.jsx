import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Clock,
  Wallet,
  FileText,
  Send,
  ImagePlus,
  X,
  CheckCircle2,
  AlertCircle,
  Bus,
  RefreshCw,
} from "lucide-react";

import { useTransport } from "../../context/TransportContext";
import disputeService from "../../services/disputeService";
import { apiRequest } from "../../services/apiClient";

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || amount === "") {
    return "Not set";
  }

  const value = Number(amount);

  if (Number.isNaN(value)) {
    return `₱${amount}`;
  }

  return `₱${value.toFixed(2)}`;
};

const calculateSavings = (regular, discounted) => {
  const regularFare = Number(regular);
  const discountedFare = Number(discounted);

  if (
    !Number.isFinite(regularFare) ||
    !Number.isFinite(discountedFare) ||
    regularFare <= 0
  ) {
    return null;
  }

  const savings = regularFare - discountedFare;

  return {
    amount: savings,
    percentage: (savings / regularFare) * 100,
  };
};

const getRouteId = (route) => route?._id ?? route?.id;

const getRouteName = (route) =>
  `${route?.origin_barangay || "Unknown origin"} → ${
    route?.destination_barangay || "Unknown destination"
  }`;

export default function CommuterDashboard() {
  const {
    routes = [],
    fares = [],
    loading = false,
    refreshData,
  } = useTransport();

  const [search, setSearch] = useState("");
  const [selectedRoute, setSelectedRoute] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [myDisputes, setMyDisputes] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reportsError, setReportsError] = useState("");

  // Load the commuter's submitted reports
  const loadMyReports = useCallback(async () => {
    try {
      setReportsLoading(true);
      setReportsError("");

      const response = await apiRequest("/disputes/my");

      setMyDisputes(response.disputes || []);
    } catch (error) {
      setReportsError(
        error?.message || "Unable to load your submitted reports.",
      );
    } finally {
      setReportsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyReports();
  }, [loadMyReports]);

  // Search routes by origin or destination
  const filteredRoutes = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return routes;
    }

    return routes.filter((route) => {
      const origin = String(route?.origin_barangay || "").toLowerCase();

      const destination = String(
        route?.destination_barangay || "",
      ).toLowerCase();

      return origin.includes(query) || destination.includes(query);
    });
  }, [routes, search]);

  // Validate uploaded photo
  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setErrorMessage("");
    setPhoto(file);
  };

  // Submit transportation concern
  const handleSubmitDispute = async (event) => {
    event.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!selectedRoute) {
      setErrorMessage("Please select a route.");
      return;
    }

    if (!description.trim()) {
      setErrorMessage("Please provide a description of your concern.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();

      formData.append("route_id", selectedRoute);
      formData.append("description", description.trim());

      if (photo) {
        formData.append("photo", photo);
      }

      await disputeService.create(formData);

      setSuccessMessage("Your report has been submitted successfully.");

      setSelectedRoute("");
      setDescription("");
      setPhoto(null);

      const fileInput = document.getElementById("dispute-photo");

      if (fileInput) {
        fileInput.value = "";
      }

      if (refreshData) {
        await refreshData();
      }

      await loadMyReports();
    } catch (error) {
      setErrorMessage(
        error?.message || "Unable to submit your report. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-soft)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Welcome section */}
        <section>
          <p className="text-sm font-semibold uppercase tracking-wider text-[var(--text-dark)]/60">
            Commuter portal
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[var(--text-dark)] sm:text-4xl">
            Welcome to BaoTrack
          </h1>

          <p className="mt-2 max-w-2xl text-[var(--text-dark)]/70">
            Find your route, check transportation fares, and report
            transportation concerns.
          </p>
        </section>

        {/* Quick overview */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Available routes</p>

                <h2 className="mt-2 text-3xl font-bold text-[var(--text-dark)]">
                  {routes.length}
                </h2>
              </div>

              <div className="rounded-xl bg-[var(--mint-fresh)]/50 p-3">
                <Bus className="h-6 w-6 text-[var(--text-dark)]" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Fare records</p>

                <h2 className="mt-2 text-3xl font-bold text-[var(--text-dark)]">
                  {fares.length}
                </h2>
              </div>

              <div className="rounded-xl bg-[var(--lavender-calm)]/60 p-3">
                <Wallet className="h-6 w-6 text-[var(--text-dark)]" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Report a concern</p>

                <h2 className="mt-2 text-lg font-bold text-[var(--text-dark)]">
                  We're listening
                </h2>
              </div>

              <div className="rounded-xl bg-orange-100 p-3">
                <FileText className="h-6 w-6 text-orange-700" />
              </div>
            </div>
          </div>
        </section>

        {/* Route browsing */}
        <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-dark)]">
                Browse transportation routes
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Search for your preferred origin or destination.
              </p>
            </div>

            <button
              type="button"
              onClick={() => refreshData?.()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-[var(--text-dark)] transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>

          {/* Route search */}
          <div className="relative mt-5">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search barangay or destination..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm outline-none transition focus:border-[var(--lavender-calm)] focus:ring-2 focus:ring-[var(--lavender-calm)]/40"
            />
          </div>

          {/* Route results */}
          {loading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              Loading routes...
            </div>
          ) : filteredRoutes.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
              <MapPin className="mx-auto h-10 w-10 text-gray-400" />

              <h3 className="mt-3 font-semibold text-[var(--text-dark)]">
                No routes found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                We couldn't find a route matching "{search.trim()}". Try
                searching for another barangay.
              </p>

              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-4 rounded-lg bg-[var(--text-dark)] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredRoutes.map((route) => {
                const routeId = getRouteId(route);

                const routeFare = fares.find(
                  (fare) =>
                    String(
                      fare?.route_id?._id ??
                        fare?.route_id?.id ??
                        fare?.route_id,
                    ) === String(routeId),
                );

                const studentSavings = routeFare
                  ? calculateSavings(routeFare.regular, routeFare.student)
                  : null;

                const seniorSavings = routeFare
                  ? calculateSavings(routeFare.regular, routeFare.senior)
                  : null;

                return (
                  <article
                    key={routeId}
                    className="rounded-xl border border-gray-100 bg-gray-50 p-5 transition hover:border-[var(--lavender-calm)] hover:shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-[var(--mint-fresh)]/60 p-2">
                        <MapPin className="h-5 w-5 text-[var(--text-dark)]" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-[var(--text-dark)]">
                          {getRouteName(route)}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          Transportation route
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-4 text-sm text-gray-600">
                      <span className="inline-flex items-center gap-2">
                        <Clock className="h-4 w-4" />

                        {route?.travel_time_min
                          ? `${route.travel_time_min} min`
                          : "Travel time unavailable"}
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-gray-500">
                      Operating hours:{" "}
                      {route?.operating_hours || "Not specified"}
                    </p>

                    {/* Fare information and discounts */}
                    {routeFare ? (
                      <div className="mt-4 rounded-xl border border-gray-100 bg-white p-3">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Fare information
                        </p>

                        <div className="grid grid-cols-3 gap-2">
                          {/* Regular fare */}
                          <div>
                            <p className="text-xs text-gray-400">Regular</p>

                            <p className="font-bold text-[var(--text-dark)]">
                              {formatCurrency(routeFare.regular)}
                            </p>
                          </div>

                          {/* Student fare */}
                          <div>
                            <p className="text-xs text-gray-400">Student</p>

                            <p className="font-bold text-green-700">
                              {formatCurrency(routeFare.student)}
                            </p>

                            {studentSavings && (
                              <p
                                className={`mt-1 text-[10px] font-medium ${
                                  studentSavings.amount >= 0
                                    ? "text-green-700"
                                    : "text-orange-700"
                                }`}
                              >
                                {studentSavings.amount >= 0
                                  ? `Save ${formatCurrency(studentSavings.amount)}`
                                  : `${formatCurrency(Math.abs(studentSavings.amount))} more`}
                              </p>
                            )}
                          </div>

                          {/* Senior fare */}
                          <div>
                            <p className="text-xs text-gray-400">Senior</p>

                            <p className="font-bold text-green-700">
                              {formatCurrency(routeFare.senior)}
                            </p>

                            {seniorSavings && (
                              <p
                                className={`mt-1 text-[10px] font-medium ${
                                  seniorSavings.amount >= 0
                                    ? "text-green-700"
                                    : "text-orange-700"
                                }`}
                              >
                                {seniorSavings.amount >= 0
                                  ? `Save ${formatCurrency(seniorSavings.amount)}`
                                  : `${formatCurrency(Math.abs(seniorSavings.amount))} more`}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Discount percentage */}
                        {(studentSavings || seniorSavings) && (
                          <div className="mt-3 border-t border-gray-100 pt-2">
                            <p className="text-xs text-gray-500">
                              Discount compared with regular fare:
                            </p>

                            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-green-700">
                              {studentSavings && studentSavings.amount >= 0 && (
                                <span>
                                  Student:{" "}
                                  {studentSavings.percentage.toFixed(1)}% off
                                </span>
                              )}

                              {seniorSavings && seniorSavings.amount >= 0 && (
                                <span>
                                  Senior: {seniorSavings.percentage.toFixed(1)}%
                                  off
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="mt-4 rounded-lg bg-gray-100 p-3 text-xs text-gray-500">
                        Fare information unavailable
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* My submitted reports */}
        <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-dark)]">
                My Reports
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Track the status of your submitted transportation concerns.
              </p>
            </div>

            <button
              type="button"
              onClick={loadMyReports}
              disabled={reportsLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-[var(--text-dark)] hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${reportsLoading ? "animate-spin" : ""}`}
              />
              Refresh reports
            </button>
          </div>

          {reportsLoading ? (
            <div className="py-10 text-center text-sm text-gray-500">
              Loading your reports...
            </div>
          ) : reportsError ? (
            <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {reportsError}

              <button
                type="button"
                onClick={loadMyReports}
                className="ml-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          ) : myDisputes.length === 0 ? (
            <div className="py-10 text-center">
              <FileText className="mx-auto h-10 w-10 text-gray-300" />

              <p className="mt-3 font-medium text-gray-600">
                No reports submitted yet
              </p>

              <p className="mt-1 text-sm text-gray-400">
                Your submitted transportation concerns will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {myDisputes.map((dispute) => {
                const status = (dispute.status || "pending").toLowerCase();

                const statusStyle = {
                  pending: "bg-yellow-100 text-yellow-800",
                  resolved: "bg-green-100 text-green-800",
                  rejected: "bg-red-100 text-red-800",
                };

                const photoUrl = dispute.photo_url || null;

                return (
                  <article
                    key={dispute.id}
                    className="rounded-xl border border-gray-100 bg-gray-50 p-4 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[var(--text-dark)]">
                          {getRouteName(dispute.route)}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          Submitted{" "}
                          {dispute.created_at || dispute.createdAt
                            ? new Date(
                                dispute.created_at || dispute.createdAt,
                              ).toLocaleString("en-PH", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })
                            : "Date unavailable"}
                        </p>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyle[status] || "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    </div>

                    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-600">
                      {dispute.description}
                    </p>

                    {photoUrl && (
                      <div className="mt-4">
                        <p className="mb-2 text-sm font-semibold text-gray-700">
                          Uploaded Photo
                        </p>

                        <img
                          src={photoUrl}
                          alt="Dispute evidence"
                          loading="lazy"
                          className="max-h-80 w-full max-w-md rounded-xl border border-gray-200 object-contain"
                          onError={(event) => {
                            event.currentTarget.alt =
                              "Unable to load dispute photo";
                          }}
                        />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Dispute reporting */}
        <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3">
              <FileText className="h-6 w-6 text-orange-700" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[var(--text-dark)]">
                Report a transportation concern
              </h2>

              <p className="text-sm text-gray-500">
                Submit a report about a route or transportation issue.
              </p>
            </div>
          </div>

          {successMessage && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmitDispute} className="mt-5 space-y-5">
            <div>
              <label
                htmlFor="dispute-route"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Related route
              </label>

              <select
                id="dispute-route"
                value={selectedRoute}
                onChange={(event) => setSelectedRoute(event.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[var(--lavender-calm)] focus:ring-2 focus:ring-[var(--lavender-calm)]/40"
              >
                <option value="">Select the route involved</option>

                {routes.map((route) => (
                  <option key={getRouteId(route)} value={getRouteId(route)}>
                    {getRouteName(route)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dispute-description"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Description
              </label>

              <textarea
                id="dispute-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe your concern clearly..."
                rows={5}
                maxLength={2000}
                required
                className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[var(--lavender-calm)] focus:ring-2 focus:ring-[var(--lavender-calm)]/40"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {description.length}/2000 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="dispute-photo"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Attach a photo (optional)
              </label>

              <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-5">
                <input
                  id="dispute-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />

                {photo ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ImagePlus className="h-6 w-6 shrink-0 text-[var(--text-dark)]" />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-700">
                          {photo.name}
                        </p>

                        <p className="text-xs text-gray-400">
                          {(photo.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPhoto(null);

                        const input = document.getElementById("dispute-photo");

                        if (input) {
                          input.value = "";
                        }
                      }}
                      className="rounded-lg p-2 text-gray-500 hover:bg-gray-200"
                      aria-label="Remove photo"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="dispute-photo"
                    className="flex cursor-pointer flex-col items-center text-center"
                  >
                    <ImagePlus className="h-8 w-8 text-gray-400" />

                    <span className="mt-2 text-sm font-medium text-gray-600">
                      Click to upload a photo
                    </span>

                    <span className="mt-1 text-xs text-gray-400">
                      Image files only, maximum 5 MB
                    </span>
                  </label>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || routes.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--text-dark)] px-5 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Send className="h-4 w-4" />

              {submitting ? "Submitting report..." : "Submit report"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
