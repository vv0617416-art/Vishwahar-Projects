import { NavLink } from "react-router-dom";

function Sidebar() {
  const role = localStorage.getItem("user_role");

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-blue-600 text-white shadow-sm"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  const sectionClass =
    "mb-2 mt-6 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500";

  return (
    <aside className="fixed left-0 top-0 z-20 h-screen w-64 overflow-y-auto bg-slate-950 px-4 py-6 text-white">

      {/* Logo */}

      <div className="mb-8 border-b border-slate-800 px-2 pb-6">
        <h1 className="text-xl font-bold">
          API Marketplace
        </h1>

        <p className="mt-1 text-xs text-slate-400">
          Developer Platform
        </p>
      </div>

      <nav>

        {/* ================= ADMIN ================= */}

        {role === "platform_admin" && (
          <>
            <p className={sectionClass}>
              Administration
            </p>

            <NavLink
              to="/admin"
              className={linkClass}
            >
              <span>▣</span>
              Dashboard
            </NavLink>

            {/* User Management - Admin Only */}

            <p className={sectionClass}>
              User Management
            </p>

            <NavLink
              to="/admin/users"
              className={linkClass}
            >
              <span>♙</span>
              Users
            </NavLink>

            <NavLink
              to="/organizations"
              className={linkClass}
            >
              <span>▤</span>
              Organizations
            </NavLink>

            {/* API Management */}

            <p className={sectionClass}>
              API Management
            </p>

            <NavLink
              to="/admin/apis/review"
              className={linkClass}
            >
              <span>◈</span>
              API Review
            </NavLink>

            <NavLink
              to="/admin/apis/approved"
              className={linkClass}
            >
              <span>✓</span>
              Approved APIs
            </NavLink>

            <NavLink
              to="/admin/apis/published"
              className={linkClass}
            >
              <span>●</span>
              Published APIs
            </NavLink>

            {/* Platform */}

            <p className={sectionClass}>
              Platform
            </p>

            <NavLink
              to="/admin/subscriptions"
              className={linkClass}
            >
              <span>◇</span>
              Subscriptions
            </NavLink>

            <NavLink
              to="/admin/revenue"
              className={linkClass}
            >
              <span>₹</span>
              Revenue
            </NavLink>

            <NavLink
              to="/admin/analytics"
              className={linkClass}
            >
              <span>▥</span>
              Platform Analytics
            </NavLink>

            <NavLink
              to="/admin/audit-logs"
              className={linkClass}
            >
              <span>▤</span>
              Audit Logs
            </NavLink>
          </>
        )}

        {/* ================= PROVIDER ================= */}

        {role === "api_provider" && (
          <>
            <p className={sectionClass}>
              Provider
            </p>

            <NavLink
              to="/provider"
              className={linkClass}
            >
              <span>▣</span>
              Dashboard
            </NavLink>

            <NavLink
              to="/organizations"
              className={linkClass}
            >
              <span>▤</span>
              Organizations
            </NavLink>

            <NavLink
              to="/provider/apis"
              className={linkClass}
            >
              <span>◫</span>
              My APIs
            </NavLink>

            <NavLink
              to="/apis/create"
              className={linkClass}
            >
              <span>＋</span>
              Create API
            </NavLink>

            <NavLink
              to="/apis/1/plans"
              className={linkClass}
            >
              <span>◇</span>
              API Plans
            </NavLink>

            {/* API Management */}

            <p className={sectionClass}>
              API Management
            </p>

            <NavLink
              to="/provider/apis"
              className={linkClass}
            >
              <span>▤</span>
              API Management
            </NavLink>

            <NavLink
              to="/provider/developers"
              className={linkClass}
            >
              <span>♙</span>
              Developers
            </NavLink>

            {/* Usage & Analytics */}

            <p className={sectionClass}>
              Usage & Analytics
            </p>

            <NavLink
              to="/provider/usage"
              className={linkClass}
            >
              <span>▥</span>
              API Usage
            </NavLink>

            <NavLink
              to="/provider/analytics"
              className={linkClass}
            >
              <span>◫</span>
              Analytics
            </NavLink>
          </>
        )}

        {/* ================= DEVELOPER ================= */}

        {role === "developer" && (
          <>
            <p className={sectionClass}>
              Developer
            </p>

            <NavLink
              to="/developer"
              className={linkClass}
            >
              <span>▣</span>
              Dashboard
            </NavLink>

            <NavLink
              to="/developer/marketplace"
              className={linkClass}
            >
              <span>◫</span>
              API Marketplace
            </NavLink>

            <NavLink
              to="/developer/documentation"
              className={linkClass}
            >
              <span>▤</span>
              API Documentation
            </NavLink>

            {/* Subscriptions & Access */}

            <p className={sectionClass}>
              Subscriptions & Access
            </p>

            <NavLink
              to="/developer/subscriptions"
              className={linkClass}
            >
              <span>◇</span>
              Subscriptions
            </NavLink>

            <NavLink
              to="/developer/api-keys"
              className={linkClass}
            >
              <span>⚿</span>
              API Keys
            </NavLink>

            <NavLink
              to="/developer/api-console"
              className={linkClass}
            >
              <span>⌘</span>
              API Console
            </NavLink>

            {/* Usage & Payments */}

            <p className={sectionClass}>
              Usage & Payments
            </p>

            <NavLink
              to="/developer/analytics"
              className={linkClass}
            >
              <span>▥</span>
              Usage Analytics
            </NavLink>

            <NavLink
              to="/developer/payments"
              className={linkClass}
            >
              <span>₹</span>
              Billing & Payments
            </NavLink>
          </>
        )}

      </nav>
    </aside>
  );
}

export default Sidebar;