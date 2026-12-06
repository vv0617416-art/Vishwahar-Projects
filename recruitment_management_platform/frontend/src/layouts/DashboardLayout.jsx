import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  FileText,
  CalendarDays,
  Bell,
  LogOut,
  PlusCircle,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

function DashboardLayout({ role }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const menus = {
    Admin: [
      { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
      { name: 'Users', path: '/admin/users', icon: Users },
      { name: 'Jobs', path: '/admin/jobs', icon: BriefcaseBusiness },
    ],

    Recruiter: [
      { name: 'Dashboard', path: '/recruiter/dashboard', icon: LayoutDashboard },
      { name: 'Create Job', path: '/recruiter/create-job', icon: PlusCircle },
      { name: 'My Jobs', path: '/recruiter/jobs', icon: BriefcaseBusiness },
      { name: 'Applications', path: '/recruiter/applications', icon: FileText },
      { name: 'Interviews', path: '/recruiter/interviews', icon: CalendarDays },
    ],

    Candidate: [
      { name: 'Dashboard', path: '/candidate/dashboard', icon: LayoutDashboard },
      { name: 'Browse Jobs', path: '/candidate/jobs', icon: BriefcaseBusiness },
      { name: 'My Applications', path: '/candidate/applications', icon: FileText },
      { name: 'Interviews', path: '/candidate/interviews', icon: CalendarDays },
      { name: 'Notifications', path: '/candidate/notifications', icon: Bell },
    ],
  }

  return (
    <div className="flex min-h-screen bg-slate-100">

      <aside className="hidden w-64 flex-col bg-slate-900 text-white md:flex">

        <div className="border-b border-slate-700 p-6">
          <h1 className="text-xl font-bold">RecruitPro</h1>
          <p className="mt-1 text-xs text-slate-400">
            Recruitment Management
          </p>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {menus[role]?.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === `/${role.toLowerCase()}/dashboard`}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            )
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 border-t border-slate-700 p-5 text-slate-300 hover:bg-slate-800"
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="min-w-0 flex-1">

        <header className="flex items-center justify-between bg-white px-6 py-5 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {role} Dashboard
            </h2>

            <p className="text-sm text-slate-500">
              Welcome, {user?.name || role}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {user?.name?.charAt(0)?.toUpperCase() || role.charAt(0)}
            </div>

            <span className="hidden text-sm font-medium text-slate-700 sm:block">
              {user?.name || role}
            </span>
          </div>
        </header>

        <section className="p-6">
          <Outlet />
        </section>

      </main>
    </div>
  )
}

export default DashboardLayout