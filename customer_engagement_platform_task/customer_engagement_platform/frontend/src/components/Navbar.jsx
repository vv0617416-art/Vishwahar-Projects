import { Bell, LogOut, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
      <div>
        <h2 className="font-semibold text-slate-800">
          Customer Engagement Platform
        </h2>
        <p className="text-xs text-slate-500">CRM Workspace</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          title="Notifications"
          onClick={() => navigate("/notifications")}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={20} />
        </button>

        <div className="hidden items-center gap-2 sm:flex">
          <div className="rounded-full bg-cyan-50 p-2 text-cyan-700">
            <UserRound size={18} />
          </div>
          <span className="max-w-36 truncate text-sm font-medium text-slate-700">
            {user?.full_name || "CRM User"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
