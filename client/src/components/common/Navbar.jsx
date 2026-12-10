import { Bus, LogOut, UserCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function formatRole(role) {
  if (!role) return "User";

  return String(role)
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function Navbar() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const displayName =
    user?.name ||
    user?.fullName ||
    user?.email ||
    "BaoTrack User";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">

        {/* Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lavender-calm">
            <Bus size={23} className="text-text-dark" />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-text-dark">
              BaoTrack
            </h1>
            <p className="hidden text-xs text-gray-500 sm:block">
              Transportation Monitoring System
            </p>
          </div>
        </div>

        {/* User information and logout */}
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden items-center gap-2 sm:flex">
            <UserCircle size={25} className="shrink-0 text-gray-500" />

            <div className="max-w-40">
              <p className="truncate text-sm font-semibold text-text-dark">
                {displayName}
              </p>

              <p className="text-xs capitalize text-gray-500">
                {formatRole(user?.role)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={17} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
