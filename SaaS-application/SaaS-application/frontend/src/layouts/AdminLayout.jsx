import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function InstructorLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = () => { logout(); navigate("/login"); };

  const links = [
    { to: "/instructor/dashboard",     label: "📊 Dashboard" },
    { to: "/instructor/courses",       label: "📚 My Courses" },
    { to: "/instructor/users",         label: "👥 Students" },
    { to: "/instructor/enrollments",   label: "✅ Enrollments" },
    { to: "/instructor/subscriptions", label: "💳 Subscriptions" },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-56 bg-emerald-900 text-white flex flex-col">
        <div className="p-5 border-b border-emerald-800">
          <div className="text-lg font-bold">🎓 LearnSaaS</div>
          <div className="text-xs text-emerald-300 mt-1">Instructor Panel</div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map(l => {
            const active = location.pathname === l.to;
            return (
              <Link key={l.to} to={l.to}
                className={`block px-3 py-2 rounded text-sm transition ${
                  active ? "bg-emerald-700 text-white" : "hover:bg-emerald-800"
                }`}>
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-emerald-800">
          <div className="text-xs text-emerald-300 truncate mb-1">{user?.email}</div>
          <span className="text-xs bg-emerald-600 px-2 py-0.5 rounded">INSTRUCTOR</span>
          <button onClick={handleLogout}
            className="mt-2 w-full text-sm bg-red-600 hover:bg-red-700 rounded py-1.5 transition">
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
