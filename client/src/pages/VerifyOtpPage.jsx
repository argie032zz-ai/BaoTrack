import { useState } from "react";
import {
  ArrowLeft,
  Bus,
  ShieldCheck,
  RefreshCw,
  KeyRound,
} from "lucide-react";
import authService from "../services/authService";

export default function VerifyOtpPage({
  channel,
  destination,
  onBack,
  onVerified,
}) {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleOtpChange = (event) => {
    const value = event.target.value.replace(/\D/g, "").slice(0, 6);
    setOtp(value);
    setError("");
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    try {
      setLoading(true);

      const result = await authService.verifyPasswordResetOtp(
        channel,
        destination,
        otp
      );

      const resetToken =
        result?.resetToken ||
        result?.data?.resetToken;

      if (!resetToken) {
        throw new Error("Verification succeeded but no reset token was returned.");
      }

      onVerified(resetToken);
    } catch (err) {
      setError(
        err.message || "Invalid or expired verification code. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");

    try {
      setResending(true);

      await authService.resendPasswordResetOtp(channel, destination);

      setOtp("");
      setMessage(
        "If the account is eligible, a new verification code will be sent."
      );
    } catch (err) {
      setError(
        err.message || "Unable to resend the verification code. Please try again."
      );
    } finally {
      setResending(false);
    }
  };

  const maskedDestination =
    channel === "email"
      ? destination.replace(
          /^(.{2}).*(@.*)$/,
          "$1••••$2"
        )
      : destination.replace(
          /^(\+\d{2,4})\d+(\d{2})$/,
          "$1••••••$2"
        );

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

        {/* Verification Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
          <button
            type="button"
            onClick={onBack}
            disabled={loading || resending}
            className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[var(--text-dark,#2e4540)]"
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <div className="mb-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--mint-fresh,#adebb3)] text-[var(--text-dark,#2e4540)]">
              <ShieldCheck size={25} />
            </div>

            <h2 className="text-2xl font-bold text-slate-800">
              Verify Your Account
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Enter the 6-digit verification code sent to your{" "}
              {channel === "email" ? "email address" : "phone number"}.
            </p>

            <p className="mt-2 break-all text-sm font-semibold text-[var(--text-dark,#2e4540)]">
              {maskedDestination}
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

          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label
                htmlFor="otp"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Verification Code
              </label>

              <div className="relative">
                <KeyRound
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={otp}
                  onChange={handleOtpChange}
                  disabled={loading}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-center text-lg font-bold tracking-[0.5em] outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--text-dark,#2e4540)] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Verifying...
                </>
              ) : (
                "Verify Code"
              )}
            </button>
          </form>

          {/* Resend */}
          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <p className="text-sm text-slate-500">
              Didn't receive the code?
            </p>

            <button
              type="button"
              onClick={handleResend}
              disabled={resending || loading}
              className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-[var(--text-dark,#2e4540)] transition hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={resending ? "animate-spin" : ""}
              />
              {resending ? "Resending..." : "Resend Verification Code"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          BaoTrack Transportation Monitoring System
        </p>
      </div>
    </main>
  );
}
