import { useState } from "react";
import {
  ArrowLeft,
  Bus,
  Mail,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import authService from "../services/authService";

export default function ForgotPasswordPage({ onBack, onOtpSent }) {
  const [channel, setChannel] = useState("email");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const cleanDestination = destination.trim();

    if (!cleanDestination) {
      setError(
        channel === "email"
          ? "Please enter your email address."
          : "Please enter your phone number."
      );
      return;
    }

    if (
      channel === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanDestination)
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    if (
      channel === "sms" &&
      !/^\+[1-9]\d{7,14}$/.test(cleanDestination)
    ) {
      setError("Use international format, for example +639123456789.");
      return;
    }

    try {
      setLoading(true);

      await authService.requestPasswordReset(
        channel,
        channel === "email"
          ? cleanDestination.toLowerCase()
          : cleanDestination
      );

      setMessage("If the account is eligible, a verification code will be sent.");

      onOtpSent({
        channel,
        destination:
          channel === "email"
            ? cleanDestination.toLowerCase()
            : cleanDestination,
      });
    } catch (err) {
      setError(
        err.message || "Unable to request a verification code. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg-soft,#ffffe3)] px-4 py-10">
      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--lavender-calm,#d3d3ff)] text-[var(--text-dark,#2e4540)] shadow-sm">
            <Bus size={34} />
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-dark,#2e4540)]">
            BaoTrack
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Transportation Monitoring and Management System
          </p>
        </div>

        {/* Recovery Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
          <button
            type="button"
            onClick={onBack}
            disabled={loading}
            className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[var(--text-dark,#2e4540)]"
          >
            <ArrowLeft size={17} />
            Back to Login
          </button>

          <div className="mb-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--mint-fresh,#adebb3)] text-[var(--text-dark,#2e4540)]">
              <ShieldCheck size={25} />
            </div>

            <h2 className="text-2xl font-bold text-slate-800">
              Forgot Password?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Don't worry! Choose how you want to receive your verification
              code so you can reset your BaoTrack password.
            </p>
          </div>

          {/* Feedback */}
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {message && (
            <div
              role="status"
              className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Delivery Method */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Verification Method
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setChannel("email");
                    setDestination("");
                    setError("");
                    setMessage("");
                  }}
                  disabled={loading}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                    channel === "email"
                      ? "border-[var(--lavender-calm,#d3d3ff)] bg-[var(--lavender-calm,#d3d3ff)]/40 text-[var(--text-dark,#2e4540)] ring-2 ring-[var(--lavender-calm,#d3d3ff)]"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Mail size={18} />
                  Email
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setChannel("sms");
                    setDestination("");
                    setError("");
                    setMessage("");
                  }}
                  disabled={loading}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                    channel === "sms"
                      ? "border-[var(--mint-fresh,#adebb3)] bg-[var(--mint-fresh,#adebb3)]/40 text-[var(--text-dark,#2e4540)] ring-2 ring-[var(--mint-fresh,#adebb3)]"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Phone size={18} />
                  SMS
                </button>
              </div>
            </div>

            {/* Destination */}
            <div>
              <label
                htmlFor="recovery-destination"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                {channel === "email" ? "Email Address" : "Phone Number"}
              </label>

              <div className="relative">
                {channel === "email" ? (
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                ) : (
                  <Phone
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                )}

                <input
                  id="recovery-destination"
                  type={channel === "email" ? "email" : "tel"}
                  autoComplete={channel === "email" ? "email" : "tel"}
                  placeholder={
                    channel === "email"
                      ? "Enter your email address"
                      : "+639123456789"
                  }
                  value={destination}
                  onChange={(event) => {
                    setDestination(event.target.value);
                    setError("");
                    setMessage("");
                  }}
                  disabled={loading}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                />
              </div>

              {channel === "sms" && (
                <p className="mt-2 text-xs text-slate-500">
                  Enter your number using international format, including the
                  country code.
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--text-dark,#2e4540)] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Send Verification Code
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          BaoTrack Transportation Monitoring System
        </p>
      </div>
    </main>
  );
}
