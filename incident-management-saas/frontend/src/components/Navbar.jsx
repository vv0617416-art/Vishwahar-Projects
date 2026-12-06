
import { Bell, Menu, LogOut, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  const displayName =
    user?.name || user?.full_name || user?.email || "User";

  return (
    <header className="top-navbar">
      <button
        type="button"
        className="icon-button mobile-menu"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        <Menu size={21} />
      </button>

      <div className="navbar-heading">
        <span>Incident Management</span>
        <small>Workspace / Overview</small>
      </div>

      <div className="navbar-actions">
        <div className="user-avatar">
          <UserRound size={19} />
        </div>

        <div className="user-info">
          <strong>{displayName}</strong>
          <span>{user?.role || "User"}</span>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={logout}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}
