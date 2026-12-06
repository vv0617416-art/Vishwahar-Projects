import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const link = ({ isActive }) =>
    `px-2 py-1 rounded ${
      isActive
        ? "text-orange-600 font-semibold"
        : "hover:text-orange-600"
    }`;

  return (
    <header className="sticky top-0 z-10 border-b bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3 text-sm">

        {/* Logo */}
        <Link
          to={user ? (user.role === "ADMIN" ? "/admin/dashboard" : "/menu") : "/login"}
          className="mr-4 text-lg font-bold text-orange-600"
        >
          🍽 Foodie
        </Link>

        {/* Show navigation only after login */}
        {user && (
          <>
            {/* Customer Navigation */}
            {user.role !== "ADMIN" && (
              <>
                <NavLink to="/menu" className={link}>
                  Menu
                </NavLink>

                <NavLink to="/cart" className={link}>
                  Cart
                </NavLink>

                <NavLink to="/orders" className={link}>
                  Orders
                </NavLink>

                <NavLink to="/reservations" className={link}>
                  Reservations
                </NavLink>
              </>
            )}

            {/* Admin Navigation */}
            {user.role === "ADMIN" && (
              <>
                <NavLink to="/admin/dashboard" className={link}>
                  Dashboard
                </NavLink>

                <NavLink to="/admin/menu" className={link}>
                  Manage Menu
                </NavLink>

                <NavLink to="/admin/orders" className={link}>
                  Orders
                </NavLink>

                <NavLink to="/admin/reservations" className={link}>
                  Reservations
                </NavLink>

                <NavLink to="/admin/tables" className={link}>
                  Tables
                </NavLink>
              </>
            )}
          </>
        )}

        {/* Right side */}
        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <>
              <span className="text-stone-500">
                {user.name} ({user.role})
              </span>

              <button
                className="btn-ghost"
                onClick={() => {
                  logout();
                  nav("/login");
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn-ghost" to="/login">
                Login
              </Link>

              <Link className="btn" to="/register">
                Register
              </Link>
            </>
          )}
        </div>

      </div>
    </header>
  );
}