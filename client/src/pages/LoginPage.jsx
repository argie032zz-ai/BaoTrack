import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, Bus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage({ onForgotPassword, onSignUp }) {
  const { login, loading, error: authError } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.email.trim() || !form.password) {
      setFormError("Please enter your email and password.");
      return;
    }

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });

      // App.jsx handles dashboard rendering after login.
    } catch (err) {
      setFormError(err.message || "Unable to sign in. Please try again.");
    }
  };

  const displayedError = formError || authError;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg-soft)] px-4 py-10">
      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--lavender-calm)] text-[var(--text-dark)] shadow-sm">
            <Bus size={34} />
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-dark)]">
            BaoTrack
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Transportation Monitoring and Management System
          </p>

          <p className="mt-3 text-xs font-semibold tracking-widest text-[var(--text-dark)]">
            DEVELOPED BY OUSIOTHERA
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800">
              Welcome back
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Sign in to access your BaoTrack account.
            </p>
          </div>

          {/* Error Message */}
          {displayedError && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {displayedError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-12 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  disabled={loading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {/* Forgot Password */}
              <div className="mt-3 text-right">
                <button
                  type="button"
                  onClick={onForgotPassword}
                  disabled={loading}
                  className="text-sm font-semibold text-[var(--text-dark)] transition hover:text-indigo-600 disabled:opacity-50"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            {/* Sign Up */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={onSignUp}
                  className="font-semibold text-[var(--text-dark,#2e4540)] transition hover:underline"
                >
                  Sign Up
                </button>
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--text-dark)] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-500">
          BaoTrack Transportation Monitoring System
        </p>

        <p className="mt-1 text-center text-xs font-medium text-slate-400">
          © {new Date().getFullYear()} OusioThera. All rights reserved.
        </p>
      </div>
    </main>
  );
}
