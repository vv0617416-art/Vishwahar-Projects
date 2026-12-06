import {
  LayoutDashboard,
  BookOpen,
  FileText,
  ClipboardList,
  Award,
  CreditCard,
  User,
  LogOut,
  Rocket,
  FileCheck,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function StudentSidebar() {
  const { logout } = useAuth();

  const menus = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/student",
    },
    {
      name: "Browse Courses",
      icon: BookOpen,
      path: "/student/browse-courses",
    },
    {
      name: "My Courses",
      icon: BookOpen,
      path: "/student/courses",
    },
    {
      name: "Lessons",
      icon: FileText,
      path: "/student/lessons",
    },
    {
      name: "Assignments",
      icon: ClipboardList,
      path: "/student/assignments",
    },
    {
      name: "Exams",
      icon: FileCheck,
      path: "/student/exams",
    },
    {
      name: "Certificates",
      icon: Award,
      path: "/student/certificates",
    },
    {
      name: "Make Payment",
      icon: CreditCard,
      path: "/student/make-payment",
    },
    {
      name: "Payments",
      icon: CreditCard,
      path: "/student/payments",
    },
    {
      name: "Profile",
      icon: User,
      path: "/student/profile",
    },
  ];

  return (
    <aside className="w-72 bg-gradient-to-b from-[#0f1230] via-[#161a3f] to-[#1b1547] text-white flex flex-col shadow-2xl">

      {/* Logo */}
      <NavLink
        to="/student"
        className="h-20 flex items-center gap-3 px-6 border-b border-white/10"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-400 to-indigo-500 flex items-center justify-center">
          <Rocket size={20} className="text-white" />
        </div>

        <div>
          <h1 className="text-lg font-bold">Smart LMS</h1>
          <p className="text-xs text-indigo-300">Student</p>
        </div>
      </NavLink>

      {/* Menu */}
      <nav className="flex-1 px-3 py-6 space-y-2">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.name}
              to={menu.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  isActive
                    ? "bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white"
                    : "text-indigo-100 hover:bg-white/10"
                }`
              }
            >
              <Icon size={18} />
              <span>{menu.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 rounded-xl py-3"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>

    </aside>
  );
}

export default StudentSidebar;