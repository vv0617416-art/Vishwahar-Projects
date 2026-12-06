import { NavLink, useNavigate } from "react-router-dom";
import { LuLogOut } from "react-icons/lu";
import { useAuth } from "../context/AuthContext";
import { navForRole } from "../utils/nav";
import { roleLabel } from "../utils/format";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = navForRole(user?.role);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-paper flex">
      {/* Sidebar — loading-dock control panel */}
      <aside className="w-60 shrink-0 bg-ink text-white flex flex-col fixed h-screen">
        <div className="h-16 flex items-center px-5 border-b border-ink-line">
          <p className="text-sm font-semibold leading-none">
            Warehouse Manager
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-white/10 text-white font-medium"
                    : "text-white/55 hover:text-white hover:bg-white/5"
                }`
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-ink-line">
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/5">
            <div className="h-7 w-7 rounded-full bg-amber-soft text-amber-deep flex items-center justify-center text-xs font-display font-semibold shrink-0">
              {(user?.full_name || "?").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">
                {user?.full_name}
              </p>
              <p className="text-[10px] text-white/40 font-mono truncate">
                {roleLabel(user?.role)}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-2 w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-white/50 hover:text-white hover:bg-white/5 transition-colors"
          >
            <LuLogOut size={14} />
            Log out
          </button>
        </div>
      </aside>

      {/* Content */}
      <div className="flex-1 ml-60 min-w-0">
        <main className="px-8 py-8 max-w-6xl">{children}</main>
      </div>
    </div>
  );
}
