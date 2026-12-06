import { NavLink, useNavigate } from "react-router-dom";

function HRSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <aside className="sidebar">

      <div className="sidebar-header">
        <h2>HR Recruitment</h2>
        <p>HR Manager Panel</p>
      </div>

      <nav className="sidebar-nav">

        <NavLink
          to="/hr/dashboard"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/hr/jobs"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Jobs
        </NavLink>

        <NavLink
          to="/hr/applications"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Applications
        </NavLink>

        <NavLink
          to="/hr/interviews"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Interviews
        </NavLink>

        <NavLink
          to="/hr/offers"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Offer Letters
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

export default HRSidebar;