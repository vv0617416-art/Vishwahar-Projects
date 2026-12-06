
import { NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardList,
  Bell,
  BarChart3,
  PlusCircle,
  LogOut,
  School,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = {
  Admin: [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Users", path: "/admin/users", icon: Users },
    { name: "Courses", path: "/admin/courses", icon: BookOpen },
    { name: "Enrollments", path: "/admin/enrollments", icon: GraduationCap },
    { name: "Assessments", path: "/admin/assessments", icon: ClipboardList },
    { name: "Notifications", path: "/admin/notifications", icon: Bell },
    { name: "Analytics", path: "/admin/analytics", icon: BarChart3 },
  ],

  Instructor: [
    { name: "Dashboard", path: "/instructor/dashboard", icon: LayoutDashboard },
    { name: "My Courses", path: "/instructor/courses", icon: BookOpen },
    { name: "Create Course", path: "/instructor/courses/create", icon: PlusCircle },
    { name: "Create Assessment", path: "/instructor/assessments/create", icon: ClipboardList },
  ],

  Student: [
    { name: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
    { name: "Explore Courses", path: "/student/courses", icon: BookOpen },
    { name: "My Enrollments", path: "/student/enrollments", icon: GraduationCap },
    { name: "Assessments", path: "/student/assessments", icon: ClipboardList },
    { name: "Notifications", path: "/student/notifications", icon: Bell },
  ],
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = navigation[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col bg-slate-900 text-white">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-slate-700 px-6 py-6">
        <div className="rounded-lg bg-primary p-2">
          <School size={24} />
        </div>

        <div>
          <h1 className="text-lg font-bold">SmartLearn</h1>
          <p className="text-xs text-slate-400">
            Learning Platform
          </p>
        </div>
      </div>

      {/* User Details */}
      <div className="border-b border-slate-700 px-6 py-5">
        <p className="truncate text-sm font-semibold">
          {user?.name}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {user?.role}
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-5">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-primary text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t border-slate-700 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-slate-800"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
