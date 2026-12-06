import { NavLink, useNavigate } from "react-router-dom";

function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    navigate("/login");
  };

  return (
    <aside className="sidebar">

      <div className="sidebar-header">
        <h2>HR Recruitment</h2>
        <p>Company Admin Panel</p>
      </div>

      <nav className="sidebar-nav">

        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/organization"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Organization
        </NavLink>

        <NavLink
          to="/admin/subscription"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Subscription
        </NavLink>

        <NavLink
          to="/admin/payments"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Payment History
        </NavLink>

      </nav>

      <button
        className="sidebar-logout"
        onClick={handleLogout}
      >
        Logout
      </button>

    </aside>
  );
}

export default AdminSidebar;