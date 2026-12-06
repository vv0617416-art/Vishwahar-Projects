
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Store,
  FileText,
  ClipboardList,
  ShoppingCart,
  Bell,
  History,
  Webhook,
  LogOut,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const navigation = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Users",
    path: "/users",
    icon: Users,
    roles: ["admin"],
  },
  {
    label: "Departments",
    path: "/departments",
    icon: Building2,
    roles: ["admin", "procurement_manager"],
  },
  {
    label: "Vendors",
    path: "/vendors",
    icon: Store,
    roles: ["admin"],
  },
  {
    label: "RFQs",
    path: "/rfqs",
    icon: FileText,
    roles: ["admin", "procurement_manager", "vendor"],
  },
  {
    label: "Quotations",
    path: "/quotations",
    icon: ClipboardList,
    roles: ["admin", "procurement_manager", "vendor"],
  },
  {
    label: "Purchase Orders",
    path: "/purchase-orders",
    icon: ShoppingCart,
  },
  {
    label: "Notifications",
    path: "/notifications",
    icon: Bell,
    roles: ["admin", "vendor"],
  },
  {
    label: "Audit Logs",
    path: "/audit-logs",
    icon: History,
    roles: ["admin"],
  },
  {
    label: "Webhook Logs",
    path: "/webhook-logs",
    icon: Webhook,
    roles: ["admin"],
  },
];

export default function Sidebar({ open = false, onClose }) {
  const { user, logout } = useAuth();

  const visibleItems = navigation.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  );

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div>
            <h1 className="text-lg font-bold">ProcureFlow</h1>
            <p className="text-xs text-slate-400">
              Vendor Bidding SaaS
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded p-2 hover:bg-slate-800 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {visibleItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                    isActive
                      ? "bg-blue-600 font-semibold text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <p className="truncate text-sm font-medium">
            {user?.name || user?.email || "User"}
          </p>

          <p className="mb-3 mt-1 text-xs capitalize text-slate-400">
            {user?.role?.replaceAll("_", " ") || "Account"}
          </p>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

