import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Users,
  Bell,
  ChartNoAxesColumn,
  LogOut,
  BriefcaseBusiness,
  PlusCircle,
  Building2,
} from "lucide-react";

function Sidebar() {
  const navigate = useNavigate();

  // Get logged-in user
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const role = user.role || "Team Member";

  // Admin Menu
  const adminMenu = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Projects",
      path: "/projects",
      icon: FolderKanban,
    },
    {
      name: "Task Board",
      path: "/tasks",
      icon: ListTodo,
    },
    {
      name: "Create Task",
      path: "/tasks/create",
      icon: PlusCircle,
    },
    {
      name: "Team Management",
      path: "/team",
      icon: Users,
    },
    {
      name: "Organizations",
      path: "/organizations",
      icon: Building2,
    },
    {
      name: "Notifications",
      path: "/notifications",
      icon: Bell,
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: ChartNoAxesColumn,
    },
  ];

  // Project Manager Menu
  const managerMenu = [
    {
      name: "Dashboard",
      path: "/manager/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Projects",
      path: "/projects",
      icon: FolderKanban,
    },
    {
      name: "Task Board",
      path: "/tasks",
      icon: ListTodo,
    },
    {
      name: "Create Task",
      path: "/tasks/create",
      icon: PlusCircle,
    },
    {
      name: "Team Management",
      path: "/team",
      icon: Users,
    },
    {
      name: "Notifications",
      path: "/notifications",
      icon: Bell,
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: ChartNoAxesColumn,
    },
  ];

  // Team Member Menu
  const memberMenu = [
    {
      name: "Dashboard",
      path: "/member/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Notifications",
      path: "/notifications",
      icon: Bell,
    },
  ];

  // Select menu based on role
  let menuItems = memberMenu;

  if (role === "Admin") {
    menuItems = adminMenu;
  } else if (role === "Project Manager") {
    menuItems = managerMenu;
  }

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col">

      {/* Logo */}
      <div className="px-6 py-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <BriefcaseBusiness
            size={28}
            className="text-blue-400"
          />

          <div>
            <h1 className="text-xl font-bold">
              ProjectHub
            </h1>

            <p className="text-xs text-slate-400">
              Management Platform
            </p>
          </div>
        </div>
      </div>

      {/* User Role */}
      <div className="px-6 py-4 border-b border-slate-700">
        <p className="text-xs text-slate-400">
          Logged in as
        </p>

        <p className="text-sm font-semibold mt-1">
          {role}
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">

        <p className="text-xs font-semibold text-slate-500 uppercase mb-4 px-3">
          Main Menu
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={20} />

              <span className="text-sm font-medium">
                {item.name}
              </span>
            </NavLink>
          );
        })}

      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-slate-800 transition"
        >
          <LogOut size={20} />

          <span className="text-sm font-medium">
            Logout
          </span>
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;