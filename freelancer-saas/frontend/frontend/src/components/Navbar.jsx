import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const home =
    user?.role === "admin" ? "/admin" : user?.role === "client" ? "/client" : "/freelancer";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const links = {
    client: [
      ["/client", "Dashboard"],
      ["/client/projects", "My Projects"],
      ["/client/projects/new", "Post Project"],
      ["/client/payments", "Payments"],
    ],
    freelancer: [
      ["/freelancer", "Dashboard"],
      ["/freelancer/browse", "Browse Projects"],
      ["/freelancer/profile", "My Profile"],
      ["/freelancer/portfolio", "Portfolio"],
    ],
    admin: [
      ["/admin", "Dashboard"],
      ["/admin/users", "Users"],
      ["/admin/projects", "Projects"],
      ["/admin/contracts", "Contracts"],
      ["/admin/transactions", "Transactions"],
    ],
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to={home} className="font-bold text-brand-600 text-lg">
          Freelance<span className="text-slate-800">Hub</span>
        </Link>

        {user && (
          <nav className="hidden md:flex items-center gap-1">
            {(links[user.role] || []).map(([to, label]) => (
              <Link
                key={to}
                to={to}
                className="px-3 py-1.5 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                {label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-xs text-slate-500 hidden sm:block">
                {user.email} <span className="uppercase font-semibold text-brand-600">({user.role})</span>
              </span>
              <button onClick={handleLogout} className="btn-secondary !py-1.5 !px-3 text-xs">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary !py-1.5 !px-3 text-xs">Login</Link>
              <Link to="/register" className="btn-primary !py-1.5 !px-3 text-xs">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
