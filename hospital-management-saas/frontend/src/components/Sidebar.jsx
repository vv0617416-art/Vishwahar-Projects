import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const role = localStorage.getItem("role");

  let menus = [];

  if (role === "Super Admin") {
    menus = [
      { name: "Dashboard", path: "/dashboard" },
      { name: "Hospitals", path: "/hospitals" },
      { name: "Users", path: "/users" },
      { name: "Subscriptions", path: "/subscriptions" },
      { name: "Reports", path: "/reports" },
    ];
  }

  else if (role === "Hospital Admin") {
    menus = [
      { name: "Dashboard", path: "/dashboard" },
      { name: "Users", path: "/users" },
      { name: "Departments", path: "/departments" },
      { name: "Doctors", path: "/doctors" },
      { name: "Patients", path: "/patients" },
      { name: "Appointments", path: "/appointments" },
      { name: "Medical Records", path: "/medical-records" },
      { name: "Prescriptions", path: "/prescriptions" },
      { name: "Lab Tests", path: "/lab-tests" },
      { name: "Pharmacy", path: "/pharmacy" },
      { name: "Medicine Dispense", path: "/dispense" },
      { name: "Invoices", path: "/invoices" },
      { name: "Payments", path: "/payments" },
      { name: "Reports", path: "/reports" },
    ];
  }

  else if (role === "Doctor") {
    menus = [
      { name: "Dashboard", path: "/dashboard" },
      { name: "Appointments", path: "/appointments" },
      { name: "Medical Records", path: "/medical-records" },
      { name: "Prescriptions", path: "/prescriptions" },
      { name: "Lab Tests", path: "/lab-tests" },
      { name: "Reports", path: "/reports" },
    ];
  }

  else if (role === "Receptionist") {
    menus = [
      { name: "Dashboard", path: "/dashboard" },
      { name: "Patients", path: "/patients" },
      { name: "Appointments", path: "/appointments" },
      { name: "Invoices", path: "/invoices" },
      { name: "Payments", path: "/payments" },
      { name: "Reports", path: "/reports" },
    ];
  }

  else if (role === "Lab Technician") {
    menus = [
      { name: "Dashboard", path: "/dashboard" },
      { name: "Lab Tests", path: "/lab-tests" },
      { name: "Reports", path: "/reports" },
    ];
  }

  else if (role === "Pharmacist") {
    menus = [
      { name: "Dashboard", path: "/dashboard" },
      { name: "Pharmacy", path: "/pharmacy" },
      { name: "Medicine Dispense", path: "/dispense" },
      { name: "Reports", path: "/reports" },
    ];
  }

  else if (role === "Patient") {
    menus = [
      { name: "Dashboard", path: "/dashboard" },
      { name: "Book Appointment", path: "/appointments" },
      { name: "Prescriptions", path: "/prescriptions" },
      { name: "Lab Tests", path: "/lab-tests" },
      { name: "Invoices", path: "/invoices" },
      { name: "Payments", path: "/payments" },
    ];
  }

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmLogout) return;

    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user_id");
    localStorage.removeItem("hospital_id");
    localStorage.removeItem("full_name");
    localStorage.removeItem("email");

    toast.success("Logged out successfully");

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col">

      <div className="p-6 border-b border-slate-700">
        <h1 className="text-2xl font-bold">
          Hospital Management
        </h1>

        <p className="text-sm text-slate-300 mt-2">
          {localStorage.getItem("full_name")}
        </p>

        <p className="text-xs text-slate-400">
          {role}
        </p>
      </div>

      <nav className="flex-1 mt-4 overflow-y-auto">
        {menus.map((menu) => (
          <Link
            key={menu.path}
            to={menu.path}
            className={`block px-6 py-3 transition ${
              location.pathname === menu.path
                ? "bg-blue-600 text-white"
                : "hover:bg-slate-800"
            }`}
          >
            {menu.name}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full bg-red-600 hover:bg-red-700 py-2 rounded-lg transition"
        >
          Logout
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;