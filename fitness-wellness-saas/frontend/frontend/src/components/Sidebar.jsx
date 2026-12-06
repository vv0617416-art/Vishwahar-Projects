import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const NAV = [
  { to: "/", label: "Dashboard", roles: ["super_admin", "studio_admin"] },
  { to: "/studios", label: "Studios", roles: ["super_admin", "studio_admin"] },
  { to: "/trainers", label: "Trainers", roles: ["super_admin", "studio_admin"] },
  { to: "/members", label: "Members", roles: ["super_admin", "studio_admin", "trainer"] },
  { to: "/plans", label: "Membership Plans", roles: ["super_admin", "studio_admin"] },
  { to: "/memberships", label: "Memberships", roles: ["super_admin", "studio_admin", "member"] },
  { to: "/classes", label: "Classes", roles: ["super_admin", "studio_admin", "trainer", "member"] },
  { to: "/bookings", label: "Bookings", roles: ["super_admin", "studio_admin", "trainer", "member"] },
  { to: "/attendance", label: "Attendance", roles: ["super_admin", "studio_admin", "trainer", "member"] },
  { to: "/workouts", label: "Workout Plans", roles: ["super_admin", "studio_admin", "trainer", "member"] },
  { to: "/payments", label: "Payments", roles: ["super_admin", "studio_admin", "trainer", "member"] },
];

export default function Sidebar({ open, onNavigate }) {
  const { user } = useAuth();
  const items = NAV.filter((item) => item.roles.includes(user?.role));

  return (
    <aside
      className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-ink text-paper flex flex-col transform transition-transform duration-150 ${
        open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      <div className="px-5 py-6 border-b border-white/10">
        <div className="font-display text-3xl tracking-wide leading-none">
          FLEX<span className="text-chalk">CORE</span>
        </div>
        <div className="text-[0.65rem] font-mono uppercase tracking-widest text-white/40 mt-1">
          Studio Ops Console
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        {items.map((item, i) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-2.5 text-sm border-l-2 transition-colors ${
                isActive
                  ? "border-chalk bg-white/5 text-white font-semibold"
                  : "border-transparent text-white/60 hover:text-white hover:bg-white/5"
              }`
            }
          >
            <span className="font-mono text-[0.65rem] text-white/30 w-5">
              {String(i + 1).padStart(2, "0")}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-white/10">
        <div className="text-[0.65rem] font-mono uppercase tracking-widest text-white/30">
          Role
        </div>
        <div className="text-sm text-chalk font-semibold capitalize">
          {user?.role?.replace("_", " ")}
        </div>
      </div>
    </aside>
  );
}
