
import { Bell, Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/users": "User Management",
  "/departments": "Department Management",
  "/vendors": "Vendor Management",
  "/rfqs": "Request for Quotations",
  "/quotations": "Quotations",
  "/purchase-orders": "Purchase Orders",
  "/notifications": "Notifications",
  "/audit-logs": "Audit Logs",
  "/webhook-logs": "Webhook Logs",
};

export default function Navbar({ onMenuClick }) {
  const location = useLocation();
  const { user } = useAuth();

  const title =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith("/rfqs/") ? "RFQ Details" : "Procurement Portal");

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/notifications"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </Link>

        <div className="hidden text-right sm:block">
          <p className="max-w-48 truncate text-sm font-medium text-slate-800">
            {user?.name || user?.email || "User"}
          </p>
          <p className="text-xs capitalize text-slate-500">
            {user?.role?.replaceAll("_", " ")}
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
          {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
