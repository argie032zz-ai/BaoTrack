import { useState } from "react";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { TransportProvider } from "./context/TransportContext";

import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

import AdminPanel from "./pages/admin/AdminPanel";
import CommuterDashboard from "./pages/commuter/CommuterDashboard";
import CommuterProfile from "./pages/commuter/CommuterProfile";
import DispatcherDashboard from "./pages/DispatcherDashboard";
import DriverDashboard from "./pages/DriverDashboard";
import TodaDashboard from "./pages/TodaDashboard";

import {
  Bus,
  LogOut,
  LoaderCircle,
  AlertCircle,
  UserCircle,
} from "lucide-react";

// Loading screen
function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-soft,#ffffe3)]">
      <div className="text-center">
        <LoaderCircle
          size={40}
          className="mx-auto animate-spin text-[var(--text-dark,#2e4540)]"
        />
        <p className="mt-4 text-sm text-gray-600">Loading BaoTrack...</p>
      </div>
    </div>
  );
}

// Select dashboard according to account role
function RoleDashboard({ user }) {
  const role = String(user?.role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  switch (role) {
    case "admin":
    case "administrator":
      return <AdminPanel />;

    case "commuter":
      return <CommuterDashboard />;

    case "dispatcher":
      return <DispatcherDashboard />;

    case "driver":
      return <DriverDashboard user={user} />;

    case "toda":
    case "toda_admin":
    case "toda_officer":
      return <TodaDashboard />;

    default:
      return (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-center gap-3 text-red-700">
            <AlertCircle size={24} />
            <h2 className="font-bold">Unsupported Account Role</h2>
          </div>

          <p className="mt-2 text-sm text-red-600">
            Your account role is not recognized. Please contact the system
            administrator.
          </p>
        </div>
      );
  }
}

// Main authenticated application
function AppContent() {
  const { user, loading, logout } = useAuth();

  const [recoveryStep, setRecoveryStep] = useState("login");
  const [showProfile, setShowProfile] = useState(false);

  const recovery = useState({
    channel: "email",
    destination: "",
    resetToken: "",
  });

  const [recoveryData, setRecoveryData] = recovery;

  const normalizedRole = String(user?.role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  const isCommuter = normalizedRole === "commuter";

  const handleLogout = async () => {
    try {
      await logout();
      setShowProfile(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  // Show login, registration, or password recovery.
  if (!user) {
    if (recoveryStep === "signup") {
      return (
        <SignUpPage
          onBack={() => setRecoveryStep("login")}
          onSuccess={() => setRecoveryStep("login")}
        />
      );
    }

    if (recoveryStep === "forgot") {
      return (
        <ForgotPasswordPage
          onBack={() => setRecoveryStep("login")}
          onOtpSent={(data) => {
            setRecoveryData({
              channel: data.channel,
              destination: data.destination,
              resetToken: "",
            });

            setRecoveryStep("verify");
          }}
        />
      );
    }

    if (recoveryStep === "verify") {
      return (
        <VerifyOtpPage
          channel={recoveryData.channel}
          destination={recoveryData.destination}
          onBack={() => setRecoveryStep("forgot")}
          onVerified={(resetToken) => {
            setRecoveryData((previous) => ({
              ...previous,
              resetToken,
            }));

            setRecoveryStep("reset");
          }}
        />
      );
    }

    if (recoveryStep === "reset") {
      return (
        <ResetPasswordPage
          resetToken={recoveryData.resetToken}
          onBack={() => setRecoveryStep("verify")}
          onSuccess={() => {
            setRecoveryStep("login");

            setRecoveryData({
              channel: "email",
              destination: "",
              resetToken: "",
            });
          }}
        />
      );
    }

    return (
      <LoginPage
        onForgotPassword={() => setRecoveryStep("forgot")}
        onSignUp={() => setRecoveryStep("signup")}
      />
    );
  }

  return (
    <TransportProvider>
      <div className="min-h-screen bg-[var(--bg-soft,#ffffe3)]">
        {/* Application header */}
        <header className="sticky top-0 z-40 border-b border-gray-200 bg-white shadow-sm">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--lavender-calm,#d3d3ff)]">
                <Bus size={23} className="text-[var(--text-dark,#2e4540)]" />
              </div>

              <div>
                <h1 className="text-lg font-bold text-gray-800">BaoTrack</h1>
                <p className="text-xs text-gray-500">
                  Transportation Monitoring System
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-gray-800">
                  {user.name || user.email || "User"}
                </p>

                <p className="text-xs capitalize text-gray-500">
                  {String(user.role || "Account").replace(/[_-]/g, " ")}
                </p>
              </div>

              {isCommuter && (
                <button
                  type="button"
                  onClick={() => setShowProfile((previous) => !previous)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    showProfile
                      ? "border-[#d3d3ff] bg-[#d3d3ff] text-[#2e4540]"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <UserCircle size={17} />
                  <span className="hidden sm:inline">
                    {showProfile ? "Dashboard" : "My Profile"}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={17} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard or commuter profile */}
        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {isCommuter && showProfile ? (
            <CommuterProfile onBack={() => setShowProfile(false)} />
          ) : (
            <RoleDashboard user={user} />
          )}
        </main>
      </div>
    </TransportProvider>
  );
}

// Application provider
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
