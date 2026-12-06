
import { useLocation } from "react-router-dom";
import { UserCircle } from "lucide-react";

function Navbar() {
  const location = useLocation();

  const pageTitles = {
    "/dashboard": "Dashboard",
    "/projects": "Projects",
    "/tasks": "Task Board",
    "/team": "Team Management",
    "/notifications": "Notifications",
    "/analytics": "Analytics",
  };

  const pageTitle = pageTitles[location.pathname] || "ProjectHub";

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">

      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          {pageTitle}
        </h2>

        <p className="text-sm text-slate-500">
          Welcome to Project Management Platform
        </p>
      </div>

      <div className="flex items-center gap-3">

        <div className="text-right">
          <p className="text-sm font-semibold text-slate-800">
            {user.name || "User"}
          </p>

          <p className="text-xs text-slate-500">
            {user.email || ""}
          </p>
        </div>

        <UserCircle
          size={42}
          className="text-blue-600"
        />

      </div>

    </header>
  );
}

export default Navbar;
