import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  Activity,
  Bell,
  BarChart3,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navigationByRole = {
  Admin: [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "All Customers", path: "/customers", icon: Users },
    { label: "All Deals", path: "/deals", icon: BriefcaseBusiness },
    { label: "All Activities", path: "/activities", icon: Activity },
    { label: "Notifications", path: "/notifications", icon: Bell },
    { label: "Analytics", path: "/analytics", icon: BarChart3 },
    { label: "User Management", path: "/users", icon: ShieldCheck },
  ],

  "Sales Manager": [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Team Customers", path: "/customers", icon: Users },
    { label: "Team Deals", path: "/deals", icon: BriefcaseBusiness },
    { label: "Team Activities", path: "/activities", icon: Activity },
    { label: "Notifications", path: "/notifications", icon: Bell },
    { label: "Team Analytics", path: "/analytics", icon: BarChart3 },
    { label: "Team Members", path: "/team", icon: UsersRound },
  ],

  "Sales Representative": [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "My Customers", path: "/customers", icon: Users },
    { label: "My Deals", path: "/deals", icon: BriefcaseBusiness },
    { label: "My Activities", path: "/activities", icon: Activity },
    { label: "Notifications", path: "/notifications", icon: Bell },
  ],
};

export default function Sidebar() {
  const { user } = useAuth();
  const role = user?.role || "Sales Representative";
  const navigation =
    navigationByRole[role] || navigationByRole["Sales Representative"];

  return (
    <aside className="flex w-full flex-col bg-slate-900 text-white md:min-h-screen md:w-64 md:shrink-0">
      <div className="border-b border-slate-700 px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 font-bold text-white">
            CE
          </div>
          <div>
            <h1 className="font-bold">EngageCRM</h1>
            <p className="text-xs text-slate-400">Customer workspace</p>
          </div>
        </div>

        <div className="mt-5 rounded-lg bg-slate-800 px-3 py-3">
          <p className="truncate text-sm font-semibold">
            {user?.full_name || "User"}
          </p>
          <p className="mt-1 text-xs text-cyan-400">{role}</p>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-visible">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/dashboard"}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-cyan-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="hidden border-t border-slate-700 p-5 text-xs text-slate-400 md:block">
        Customer Engagement Platform
        <br />
        Version 1.0.0
      </div>
    </aside>
  );
}
