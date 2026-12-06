import { NavLink, useNavigate } from "react-router-dom";

function RecruiterSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>HR Recruitment</h2>
        <p>Recruiter Panel</p>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/recruiter/dashboard"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/recruiter/jobs"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Manage Jobs
        </NavLink>

        <NavLink
          to="/recruiter/applications"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Applications
        </NavLink>

        <NavLink
          to="/recruiter/interviews"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          Interviews
        </NavLink>

        <NavLink
          to="/recruiter/offers"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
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

export default RecruiterSidebar;