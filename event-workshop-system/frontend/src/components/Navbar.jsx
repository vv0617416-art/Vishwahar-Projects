import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap px-3 py-2 rounded-md text-[14px] font-medium transition-colors ${
      isActive
        ? "bg-white/15 text-white"
        : "text-blue-100 hover:bg-white/10 hover:text-white"
    }`;

  const links = [
    { to: "/workshops", label: "Workshops", show: true },
    { to: "/registrations", label: "My registrations", show: !!user },
    { to: "/admin/dashboard", label: "Dashboard", show: user?.role === "admin" },
    { to: "/admin/workshops", label: "Manage workshops", show: user?.role === "admin" },
    { to: "/admin/registrations", label: "All registrations", show: user?.role === "admin" },
  ].filter((l) => l.show);

  return (
    <header className="sticky top-0 z-30 bg-blue-900 border-b border-blue-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <NavLink to="/workshops" className="flex items-center gap-2.5 shrink-0">
            <span className="grid place-items-center w-8 h-8 rounded-md bg-white text-blue-800 font-display font-bold text-[17px]">
              W
            </span>
            <span className="font-display text-[19px] font-semibold text-white tracking-tight">
              Workshop Hub
            </span>
          </NavLink>

          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          {/* Account */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden sm:flex items-center gap-2.5">
                  <span className="grid place-items-center w-8 h-8 rounded-full bg-blue-700 text-white text-[13px] font-semibold">
                    {user.name?.charAt(0)?.toUpperCase()}
                  </span>
                  <div className="leading-tight">
                    <p className="text-[13px] font-semibold text-white">{user.name}</p>
                    <p className="text-[12px] text-blue-200 capitalize">{user.role}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 h-9 rounded-md border border-white/25 text-white text-[14px] font-medium hover:bg-white/10 transition-colors"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigate("/login")}
                  className="px-3 h-9 text-[14px] font-medium text-blue-100 hover:text-white transition-colors"
                >
                  Log in
                </button>
                <button
                  onClick={() => navigate("/register")}
                  className="px-4 h-9 rounded-md bg-white text-blue-800 text-[14px] font-semibold hover:bg-blue-50 transition-colors"
                >
                  Create account
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile navigation (the old navbar had none below md) */}
        <nav className="md:hidden nav-scroll flex items-center gap-1 overflow-x-auto pb-2 -mx-1 px-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
