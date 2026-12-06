
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Ticket,
  Users,
  BarChart3,
  Bell,
  LogOut,
  Menu,
  X,
  Boxes,
} from 'lucide-react'
import { useState } from 'react'

const navigation = {
  admin: [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Tickets', path: '/admin/tickets', icon: Ticket },
    { name: 'Agents', path: '/admin/agents', icon: Users },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { name: 'Notifications', path: '/admin/notifications', icon: Bell },
  ],
  agent: [
    { name: 'Dashboard', path: '/agent', icon: LayoutDashboard },
    { name: 'My Tickets', path: '/agent/tickets', icon: Ticket },
    {
      name: 'Notifications',
      path: '/agent/notifications',
      icon: Bell,
    },
  ],
  customer: [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    {
      name: 'Create Ticket',
      path: '/dashboard/create-ticket',
      icon: Ticket,
    },
    {
      name: 'My Tickets',
      path: '/dashboard/tickets',
      icon: Boxes,
    },
    {
      name: 'Notifications',
      path: '/dashboard/notifications',
      icon: Bell,
    },
  ],
}

const roleTitles = {
  admin: 'Admin Panel',
  agent: 'Agent Panel',
  customer: 'Customer Portal',
}

export default function Layout({ role }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    navigate('/', { replace: true })
  }

  const menuItems = navigation[role] || []

  return (
    <div className="min-h-screen bg-gray-100 md:flex">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-white transition-transform duration-200 md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-700 px-5 py-5">
          <div>
            <h1 className="text-xl font-bold">Support Ticket</h1>
            <p className="mt-1 text-sm text-slate-400">
              {roleTitles[role] || 'Portal'}
            </p>
          </div>

          <button
            type="button"
            className="rounded p-1 hover:bg-slate-800 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {menuItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={
                  item.path === '/admin' ||
                  item.path === '/agent' ||
                  item.path === '/dashboard'
                }
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-slate-700 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-300 hover:bg-red-600 hover:text-white"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-4 border-b bg-white px-4 py-4 shadow-sm md:px-6">
          <button
            type="button"
            className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <h2 className="text-lg font-semibold text-gray-800">
            {roleTitles[role] || 'Portal'}
          </h2>
        </header>

        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
