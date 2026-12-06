import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = () => { logout(); navigate("/login"); };

  const links = [
    { to: "/app/courses",     label: "📚 Courses" },
    { to: "/app/enrollments", label: "✅ My Enrollments" },
    { to: "/app/billing",     label: "💳 Billing" },
    { to: "/app/profile",     label: "👤 Profile" },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-56 bg-slate-800 text-white flex flex-col">
        <div className="p-5 border-b border-slate-700">
          <div className="text-lg font-bold">🎓 LearnSaaS</div>
          <div className="text-xs text-slate-400 mt-1">Student Panel</div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map(l => {
            const active = location.pathname === l.to;
            return (
              <Link key={l.to} to={l.to}
                className={`block px-3 py-2 rounded text-sm transition ${
                  active ? "bg-slate-600 text-white" : "hover:bg-slate-700"
                }`}>
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-700">
          <div className="text-xs text-slate-400 truncate mb-1">{user?.email}</div>
          <span className="text-xs bg-slate-600 px-2 py-0.5 rounded">STUDENT</span>
          <button onClick={handleLogout}
            className="w-full mt-2 text-sm bg-red-600 hover:bg-red-700 rounded py-1.5 transition">
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
