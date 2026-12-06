import { NavLink, useNavigate } from "react-router-dom";

function CandidateSidebar() {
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
        <p>Candidate Panel</p>
      </div>

      <nav className="sidebar-nav">

        <NavLink
          to="/candidate/dashboard"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/candidate/jobs"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          Available Jobs
        </NavLink>

        <NavLink
          to="/candidate/applications"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          My Applications
        </NavLink>

        <NavLink
          to="/candidate/offers"
          className={({ isActive }) =>
            isActive
              ? "sidebar-link active"
              : "sidebar-link"
          }
        >
          My Offers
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

export default CandidateSidebar;