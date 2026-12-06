import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

export default function Topbar({ title, onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-line">
      <div className="flex items-center justify-between px-5 lg:px-8 py-4">
        <div className="flex items-center gap-3">
          <button
            className="lg:hidden w-9 h-9 flex items-center justify-center border border-line rounded"
            onClick={onMenuClick}
            aria-label="Toggle menu"
          >
            ☰
          </button>
          <h1 className="font-display text-2xl md:text-3xl text-ink tracking-wide">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-semibold text-ink leading-tight">
              {user?.name}
            </div>
            <div className="text-xs text-ink2 leading-tight">{user?.email}</div>
          </div>
          <div className="w-9 h-9 rounded-full bg-ink text-chalk font-display text-lg flex items-center justify-center">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <button onClick={handleLogout} className="btn btn-ghost">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
