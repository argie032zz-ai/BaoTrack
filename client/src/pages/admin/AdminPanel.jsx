import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  Bus,
  Route,
  Wallet,
} from "lucide-react";

import AdminDashboard from "./AdminDashboard";
import AdminUsers from "./AdminUsers";
import AdminDisputes from "./AdminDisputes";
import AdminVehicles from "./AdminVehicles";
import AdminFares from "./AdminFares";
import RouteTerminalManager from "../../components/admin/RouteTerminalManager";

const adminPages = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "users",
    label: "User Management",
    icon: Users,
  },
  {
    id: "disputes",
    label: "Dispute Management",
    icon: AlertTriangle,
  },
  {
    id: "vehicles",
    label: "Vehicle Management",
    icon: Bus,
  },
  {
    id: "routes",
    label: "Routes & Terminals",
    icon: Route,
  },
  {
    id: "fares",
    label: "Fare Management",
    icon: Wallet,
  },
];

export default function AdminPanel() {
  const [activePage, setActivePage] = useState("dashboard");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {adminPages.map((page) => {
          const Icon = page.icon;
          const isActive = activePage === page.id;

          return (
            <button
              key={page.id}
              type="button"
              onClick={() => setActivePage(page.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={18} />
              {page.label}
            </button>
          );
        })}
      </div>

      {activePage === "dashboard" && <AdminDashboard />}

      {activePage === "users" && <AdminUsers />}

      {activePage === "disputes" && <AdminDisputes />}

      {activePage === "vehicles" && <AdminVehicles />}

      {activePage === "routes" && <RouteTerminalManager />}

      {activePage === "fares" && <AdminFares />}
    </div>
  );
}
