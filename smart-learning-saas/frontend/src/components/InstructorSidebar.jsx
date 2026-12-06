import {
  LayoutDashboard,
  BookOpen,
  FileText,
  ClipboardList,
  Users,
  Award,
  ClipboardCheck,
  FileQuestion,
  FileCheck,
  BarChart3,
  LogOut,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function InstructorSidebar() {
  const { logout } = useAuth();

  const menus = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/instructor",
    },
    {
      name: "My Courses",
      icon: BookOpen,
      path: "/instructor/courses",
    },
    {
      name: "Lessons",
      icon: FileText,
      path: "/instructor/lessons",
    },
    {
      name: "Assignments",
      icon: ClipboardList,
      path: "/instructor/assignments",
    },
    {
      name: "Assignment Submissions",
      icon: FileCheck,
      path: "/instructor/assignment-submissions",
    },
    {
      name: "Quizzes",
      icon: FileQuestion,
      path: "/instructor/quizzes",
    },
    {
      name: "Quiz Results",
      icon: BarChart3,
      path: "/instructor/quiz-results",
    },
    {
      name: "Exams",
      icon: ClipboardCheck,
      path: "/instructor/exams",
    },
    {
      name: "Students",
      icon: Users,
      path: "/instructor/students",
    },
    {
      name: "Certificates",
      icon: Award,
      path: "/instructor/certificates",
    },
  ];

  return (
    <aside className="w-72 bg-slate-900 text-white flex flex-col shadow-xl">
      {/* Logo */}
      <NavLink
        to="/instructor"
        className="h-20 flex items-center justify-center border-b border-slate-700"
      >
        <h1 className="text-2xl font-bold text-blue-400">
          Instructor Panel
        </h1>
      </NavLink>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.name}
              to={menu.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-300 hover:bg-slate-800 hover:text-white"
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
          className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 rounded-lg py-3 transition-all duration-200"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default InstructorSidebar;