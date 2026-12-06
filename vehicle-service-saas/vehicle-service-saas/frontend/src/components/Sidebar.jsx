import { NavLink } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const role = localStorage.getItem("role");

  return (
    <div className="sidebar">
      <h2 className="sidebar-title">Garage MS</h2>

      <nav className="sidebar-menu">

        {/* Dashboard */}
        <NavLink to="/dashboard" className="menu-link">
          📊 Dashboard
        </NavLink>

        {/* Admin Only */}
        {role === "admin" && (
          <>
            <NavLink to="/service-centers" className="menu-link">
              🏢 Service Centers
            </NavLink>

            <NavLink to="/users" className="menu-link">
              👤 Users
            </NavLink>

            <NavLink to="/mechanics" className="menu-link">
              👨‍🔧 Mechanics
            </NavLink>

            <NavLink to="/spare-parts" className="menu-link">
              ⚙ Spare Parts
            </NavLink>

            <NavLink to="/invoices" className="menu-link">
              🧾 Invoices
            </NavLink>

            <NavLink to="/payments" className="menu-link">
              💳 Payments
            </NavLink>

            <NavLink to="/reports" className="menu-link">
              📈 Reports
            </NavLink>
          </>
        )}

        {/* Admin + Service Advisor */}
        {(role === "admin" || role === "service_advisor") && (
          <>
            <NavLink to="/vehicles" className="menu-link">
              🚗 Vehicles
            </NavLink>

            <NavLink to="/appointments" className="menu-link">
              📅 Appointments
            </NavLink>

            <NavLink to="/work-orders" className="menu-link">
              🛠 Work Orders
            </NavLink>
          </>
        )}

        {/* Mechanic */}
        {role === "mechanic" && (
          <NavLink to="/work-orders" className="menu-link">
            🛠 My Work Orders
          </NavLink>
        )}

        {/* Customer */}
        {role === "customer" && (
          <>
            <NavLink to="/vehicles" className="menu-link">
              🚗 My Vehicles
            </NavLink>

            <NavLink to="/appointments" className="menu-link">
              📅 My Appointments
            </NavLink>

            <NavLink to="/invoices" className="menu-link">
              🧾 My Invoices
            </NavLink>

            <NavLink to="/payments" className="menu-link">
              💳 My Payments
            </NavLink>
          </>
        )}

      </nav>
    </div>
  );
}

export default Sidebar;