import { Link, useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  let role = "";

  if (token) {
    try {
      const decoded = jwtDecode(token);
      role = decoded.role;
    } catch (error) {
      console.error(error);
    }
  }

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <nav className="bg-gray-900 text-white px-6 py-4 mb-8 rounded-lg shadow-lg">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          to="/dashboard"
          className="hover:text-blue-400 font-medium"
        >
          Dashboard
        </Link>

        {/* Admin Only */}
        {role === "admin" && (
          <>
            <Link
              to="/reports"
              className="hover:text-blue-400 font-medium"
            >
              Reports
            </Link>

            <Link
              to="/doctors"
              className="hover:text-blue-400 font-medium"
            >
              Doctors
            </Link>

            <Link
              to="/patients"
              className="hover:text-blue-400 font-medium"
            >
              Patients
            </Link>

            <Link
              to="/appointments"
              className="hover:text-blue-400 font-medium"
            >
              Appointments
            </Link>

            <Link
              to="/medical-records"
              className="hover:text-blue-400 font-medium"
            >
              Medical Records
            </Link>

            <Link
              to="/prescriptions"
              className="hover:text-blue-400 font-medium"
            >
              Prescriptions
            </Link>

            <Link
              to="/invoices"
              className="hover:text-blue-400 font-medium"
            >
              Invoices
            </Link>
          </>
        )}

        {/* Doctor Only */}
        {role === "doctor" && (
          <>
            <Link
              to="/appointments"
              className="hover:text-blue-400 font-medium"
            >
              My Appointments
            </Link>

            <Link
              to="/medical-records"
              className="hover:text-blue-400 font-medium"
            >
              Medical Records
            </Link>

            <Link
              to="/prescriptions"
              className="hover:text-blue-400 font-medium"
            >
              Prescriptions
            </Link>

            <Link
              to="/reports"
              className="hover:text-blue-400 font-medium"
            >
              Reports
            </Link>
          </>
        )}

        {/* Patient Only */}
        {role === "patient" && (
          <>
            <Link
              to="/appointments"
              className="hover:text-blue-400 font-medium"
            >
              My Appointments
            </Link>

            <Link
              to="/invoices"
              className="hover:text-blue-400 font-medium"
            >
              My Invoices
            </Link>
          </>
        )}

        <div className="ml-auto">
          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-md font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;