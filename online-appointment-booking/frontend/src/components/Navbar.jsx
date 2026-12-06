import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("access_token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    toast.success("Logged out successfully");

    navigate("/login");
  };

  if (!token) {
    return null;
  }

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link
          to={
            user?.role === "ADMIN"
              ? "/admin/dashboard"
              : "/services"
          }
          className="text-xl font-bold text-blue-600"
        >
          Appointment Booking
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-5">

          {user?.role === "ADMIN" ? (
            <>
              <Link
                to="/admin/dashboard"
                className="text-slate-700 hover:text-blue-600"
              >
                Dashboard
              </Link>

              <Link
                to="/admin/services"
                className="text-slate-700 hover:text-blue-600"
              >
                Services
              </Link>

              <Link
                to="/admin/appointments"
                className="text-slate-700 hover:text-blue-600"
              >
                Appointments
              </Link>

              <Link
                to="/admin/payments"
                className="text-slate-700 hover:text-blue-600"
              >
                Payments
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/services"
                className="text-slate-700 hover:text-blue-600"
              >
                Services
              </Link>

              <Link
                to="/appointments"
                className="text-slate-700 hover:text-blue-600"
              >
                My Appointments
              </Link>
            </>
          )}

          {/* User Name */}
          <span className="text-sm text-slate-500">
            {user?.name}
          </span>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >
            Logout
          </button>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;