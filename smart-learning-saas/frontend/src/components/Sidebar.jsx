import {
  LayoutDashboard,
  Building2,
  Users,
  BookOpen,
  FileText,
  GraduationCap,
  ClipboardList,
  Award,
  Bell,
  CreditCard,
  BarChart3,
  LogOut,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { logout } = useAuth();

  const menus = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/admin",
    },
    {
      name: "Organizations",
      icon: Building2,
      path: "/organizations",
    },
    {
      name: "Users",
      icon: Users,
      path: "/users",
    },
    {
      name: "Courses",
      icon: BookOpen,
      path: "/courses",
    },
    {
      name: "Lessons",
      icon: FileText,
      path: "/lessons",
    },
    {
      name: "Enrollments",
      icon: GraduationCap,
      path: "/enrollments",
    },
    {
      name: "Assignments",
      icon: ClipboardList,
      path: "/assignments",
    },
    {
      name: "Certificates",
      icon: Award,
      path: "/certificates",
    },
    {
      name: "Notifications",
      icon: Bell,
      path: "/notifications",
    },
    {
      name: "Payments",
      icon: CreditCard,
      path: "/payments",
    },
    {
      name: "Reports",
      icon: BarChart3,
      path: "/reports",
    },

    // Results Management
    {
      name: "Results",
      icon: BarChart3,
      path: "/admin/results",
    },

    // Result Analytics
    {
      name: "Result Analytics",
      icon: BarChart3,
      path: "/admin/result-analytics",
    },
  ];

  return (
    <aside className="w-72 bg-slate-900 text-white flex flex-col shadow-xl">
      {/* Logo */}
      <div className="h-20 flex items-center justify-center border-b border-slate-700">
        <h1 className="text-2xl font-bold text-blue-400">
          Smart LMS
        </h1>
      </div>

      {/* Menu */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.name}
              to={menu.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "hover:bg-slate-800 text-gray-300"
                }`
              }
            >
              <Icon size={20} />
              <span>{menu.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 rounded-lg py-3 transition"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;