import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  FileText,
  ClipboardList,
  Award,
  CreditCard,
  User,
  LogOut,
  FileCheck,
  Search,
  Bell,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function StudentLayout() {
  const { logout } = useAuth();

  const menus = [
    { name: "Dashboard", path: "/student", icon: LayoutDashboard },
    { name: "Browse Courses", path: "/student/browse-courses", icon: BookOpen },
    { name: "My Courses", path: "/student/courses", icon: GraduationCap },
    { name: "Lessons", path: "/student/lessons", icon: FileText },
    { name: "Assignments", path: "/student/assignments", icon: FileText },
    { name: "Quizzes", path: "/student/quizzes", icon: ClipboardList },
    { name: "Exams", path: "/student/exams", icon: FileCheck },
    { name: "Certificates", path: "/student/certificates", icon: Award },
    { name: "Make Payment", path: "/student/make-payment", icon: CreditCard },
    { name: "Payments", path: "/student/payments", icon: CreditCard },
    { name: "Profile", path: "/student/profile", icon: User },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">

      {/* Sidebar */}
      <aside className="w-72 bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-2xl flex flex-col">

        <div className="p-6 border-b border-slate-700">
          <h1 className="text-3xl font-bold text-center">
            🎓 Smart LMS
          </h1>

          <p className="text-center text-slate-300 text-sm mt-2">
            Student Panel
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menus.map((menu) => (
            <NavLink
              key={menu.path}
              to={menu.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg"
                    : "hover:bg-slate-700 text-slate-200"
                }`
              }
            >
              <menu.icon size={20} />
              {menu.name}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 py-3 rounded-xl transition"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">

        {/* Top Navbar */}
        <header className="bg-white shadow px-8 py-4 flex items-center justify-between">

          <div className="relative w-96">
            <Search
              className="absolute left-3 top-3 text-gray-400"
              size={18}
            />

            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex items-center gap-6">
            <Bell className="text-gray-500 cursor-pointer" />

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
                S
              </div>

              <div>
                <p className="font-semibold">
                  Student
                </p>

                <p className="text-sm text-gray-500">
                  Welcome Back
                </p>
              </div>
            </div>
          </div>

        </header>

        <main className="flex-1 p-8 overflow-auto">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default StudentLayout;