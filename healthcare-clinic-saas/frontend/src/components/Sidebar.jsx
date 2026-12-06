import {
  NavLink,
  useNavigate
} from "react-router-dom";

import { jwtDecode } from "jwt-decode";

function Sidebar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  let role = "";

  if (token) {
    try {
      role = jwtDecode(token).role;
    } catch (error) {
      console.error(error);
    }
  }

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const navClass = ({ isActive }) =>
    isActive
      ? "text-blue-400 font-bold"
      : "text-white hover:text-blue-400";

  return (
    <div className="w-64 min-h-screen bg-gray-900 text-white p-5">
      <h2 className="text-2xl font-bold mb-8">
        Healthcare SaaS
      </h2>

      <div className="flex flex-col gap-4">

        <NavLink
          to="/dashboard"
          className={navClass}
        >
          Dashboard
        </NavLink>

        {role === "admin" && (
          <>
            <NavLink
              to="/users"
              className={navClass}
            >
              Users
            </NavLink>

            <NavLink
              to="/doctors"
              className={navClass}
            >
              Doctors
            </NavLink>

            <NavLink
              to="/patients"
              className={navClass}
            >
              Patients
            </NavLink>

            <NavLink
              to="/appointments"
              className={navClass}
            >
              Appointments
            </NavLink>

            <NavLink
              to="/medical-records"
              className={navClass}
            >
              Medical Records
            </NavLink>

            <NavLink
              to="/prescriptions"
              className={navClass}
            >
              Prescriptions
            </NavLink>

            <NavLink
              to="/invoices"
              className={navClass}
            >
              Invoices
            </NavLink>

            <NavLink
              to="/payments"
              className={navClass}
            >
              Payments
            </NavLink>

            <NavLink
              to="/reports"
              className={navClass}
            >
              Reports
            </NavLink>
          </>
        )}

        {role === "doctor" && (
          <>
            <NavLink
              to="/appointments"
              className={navClass}
            >
              My Appointments
            </NavLink>

            <NavLink
              to="/medical-records"
              className={navClass}
            >
              Medical Records
            </NavLink>

            <NavLink
              to="/prescriptions"
              className={navClass}
            >
              Prescriptions
            </NavLink>
          </>
        )}

        {role === "patient" && (
          <>
            <NavLink
              to="/appointments"
              className={navClass}
            >
              My Appointments
            </NavLink>

            <NavLink
              to="/invoices"
              className={navClass}
            >
              My Invoices
            </NavLink>

            <NavLink
              to="/payments"
              className={navClass}
            >
              Payments
            </NavLink>
          </>
        )}

        <button
          onClick={logout}
          className="mt-8 bg-red-500 hover:bg-red-600 rounded p-2 transition"
        >
          Logout
        </button>

      </div>
    </div>
  );
}

export default Sidebar;