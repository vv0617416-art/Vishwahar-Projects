import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();

    toast.success("Logged out successfully");

    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4">

        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link
            to="/dashboard"
            className="text-xl font-bold text-blue-600"
          >
            Expense Management
          </Link>

          {/* Navigation */}
          <div className="flex items-center gap-6">

            <Link
              to="/dashboard"
              className="text-gray-700 font-medium hover:text-blue-600"
            >
              Dashboard
            </Link>

            <Link
              to="/expenses"
              className="text-gray-700 font-medium hover:text-blue-600"
            >
              Expenses
            </Link>

            <Link
              to="/expenses/create"
              className="text-gray-700 font-medium hover:text-blue-600"
            >
              Create Expense
            </Link>

            {/* Reports - Manager/Admin only */}
            {(user?.role === "manager" ||
              user?.role === "admin") && (
              <Link
                to="/reports"
                className="text-gray-700 font-medium hover:text-blue-600"
              >
                Reports
              </Link>
            )}

          </div>

          {/* User + Logout */}
          <div className="flex items-center gap-4">

            {user && (
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-800">
                  {user.name}
                </p>

                <p className="text-xs text-gray-500 capitalize">
                  {user.role}
                </p>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600"
            >
              Logout
            </button>

          </div>

        </div>

      </div>
    </nav>
  );
}

export default Navbar;