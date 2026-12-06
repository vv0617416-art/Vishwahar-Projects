import {
  Home,
  Building2,
  FileText,
  CreditCard,
  Wrench,
  BarChart3,
  LogOut,
} from "lucide-react";

import { Link } from "react-router-dom";

const Sidebar = () => {
  const role = localStorage.getItem("role");

  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white shadow-lg">

      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold">
          Real Estate SaaS
        </h1>
      </div>

      <nav className="flex flex-col p-4 gap-2">

        {/* Dashboard - Everyone */}

        <Link
          to="/dashboard"
          className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
        >
          <Home size={20} />
          <span>Dashboard</span>
        </Link>

        {/* Admin & Property Manager */}

        {(role === "admin" || role === "property_manager") && (
          <>

            <Link
              to="/properties"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <Building2 size={20} />
              <span>Properties</span>
            </Link>

            <Link
              to="/applications"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <FileText size={20} />
              <span>Applications</span>
            </Link>

            <Link
              to="/leases"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <FileText size={20} />
              <span>Leases</span>
            </Link>

            <Link
              to="/payments"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <CreditCard size={20} />
              <span>Payments</span>
            </Link>

            <Link
              to="/maintenance-staff"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <Wrench size={20} />
              <span>Maintenance Staff</span>
            </Link>

            <Link
              to="/maintenance-requests"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <Wrench size={20} />
              <span>Maintenance Requests</span>
            </Link>

          </>
        )}

        {/* Admin Only Reports */}

        {role === "admin" && (
          <>

            <Link
              to="/reports/payments"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <BarChart3 size={20} />
              <span>Payment Report</span>
            </Link>

            <Link
              to="/reports/leases"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <BarChart3 size={20} />
              <span>Lease Report</span>
            </Link>

            <Link
              to="/reports/maintenance"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <BarChart3 size={20} />
              <span>Maintenance Report</span>
            </Link>

            <Link
              to="/reports/properties"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <BarChart3 size={20} />
              <span>Property Report</span>
            </Link>

            <Link
              to="/reports/tenants"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <BarChart3 size={20} />
              <span>Tenant Report</span>
            </Link>

          </>
        )}

        {/* Owner */}

        {role === "owner" && (
          <>

            <Link
              to="/properties"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <Building2 size={20} />
              <span>Properties</span>
            </Link>

            <Link
              to="/applications"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <FileText size={20} />
              <span>Applications</span>
            </Link>

            <Link
              to="/leases"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <FileText size={20} />
              <span>Leases</span>
            </Link>

            <Link
              to="/payments"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <CreditCard size={20} />
              <span>Payments</span>
            </Link>

            <Link
              to="/maintenance-requests"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <Wrench size={20} />
              <span>Maintenance Requests</span>
            </Link>

          </>
        )}

        {/* Tenant */}

        {role === "tenant" && (
          <>

            <Link
              to="/applications"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <FileText size={20} />
              <span>Applications</span>
            </Link>

            <Link
              to="/leases"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <FileText size={20} />
              <span>My Lease</span>
            </Link>

            <Link
              to="/payments"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <CreditCard size={20} />
              <span>My Payments</span>
            </Link>

            <Link
              to="/maintenance-requests"
              className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-800 transition"
            >
              <Wrench size={20} />
              <span>Maintenance Requests</span>
            </Link>

          </>
        )}

        {/* Logout */}

        <button
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            localStorage.removeItem("user_id");
            localStorage.removeItem("email");

            window.location.href = "/login";
          }}
          className="mt-8 flex items-center gap-3 rounded-lg px-4 py-3 text-red-400 hover:bg-red-600 hover:text-white transition"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>

      </nav>

    </aside>
  );
};

export default Sidebar;