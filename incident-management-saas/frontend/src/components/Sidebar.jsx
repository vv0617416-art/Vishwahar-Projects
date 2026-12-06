
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  AlertTriangle,
  Users,
  UsersRound,
  ShieldCheck,
  Settings,
  Activity,
  X,
  Bell,
  Radio,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Incidents",
    path: "/incidents",
    icon: AlertTriangle,
  },
  {
    label: "Notifications",
    path: "/notifications",
    icon: Bell,
  },
  {
    label: "WebSocket Monitor",
    path: "/websocket",
    icon: Radio,
  },
  {
    label: "Users",
    path: "/users",
    icon: Users,
    roles: ["admin", "manager"],
  },
  {
    label: "Teams",
    path: "/teams",
    icon: UsersRound,
    roles: ["admin", "manager"],
  },
  {
    label: "SLA Policies",
    path: "/sla-policies",
    icon: ShieldCheck,
    roles: ["admin", "manager"],
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
    roles: ["admin"],
  },
];

export default function Sidebar({ open = true, onClose }) {
  const { user } = useAuth();

  const visibleLinks = links.filter(
    (link) => !link.roles || link.roles.includes(user?.role)
  );

  return (
    <>
      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">IM</div>

          <div>
            <strong>IncidentHub</strong>
            <span>Management Console</span>
          </div>

          <button
            className="sidebar-close"
            aria-label="Close sidebar"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          {visibleLinks.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/dashboard"}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Activity size={17} />

          <div>
            <strong>IncidentHub</strong>
            <span>Incident Operations</span>
          </div>
        </div>
      </aside>
    </>
  );
}
