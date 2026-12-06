
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  CreditCard,
  Receipt,
  Bell,
  BarChart3,
  LogOut,
  Menu,
  X,
  Users,
} from 'lucide-react'
import api from '../services/api'

function SidebarLayout() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('access_token')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await api.get('/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        setUser(response.data)
      } catch (error) {
        localStorage.removeItem('access_token')
        navigate('/login')
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    navigate('/login')
  }

  const customerMenu = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Available Plans', path: '/plans', icon: Package },
    { name: 'My Subscriptions', path: '/my-subscriptions', icon: CreditCard },
    { name: 'Payment History', path: '/payments', icon: Receipt },
    { name: 'Notifications', path: '/notifications', icon: Bell },
  ]

  const adminMenu = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Manage Plans', path: '/manage-plans', icon: Package },
    { name: 'Available Plans', path: '/plans', icon: CreditCard },
    { name: 'My Subscriptions', path: '/my-subscriptions', icon: Receipt },
    { name: 'Payment History', path: '/payments', icon: CreditCard },
    { name: 'All Subscriptions', path: '/admin-subscriptions', icon: CreditCard },
    { name: 'All Payments', path: '/admin-payments', icon: Receipt },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  ]

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    )
  }

  const menuItems =
    user?.role === 'Admin' ? adminMenu : customerMenu

  return (
    <div className="flex min-h-screen bg-gray-100">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-5">
          <h1 className="text-xl font-bold text-blue-400">
            SubscriptPro
          </h1>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="border-b border-slate-700 px-6 py-5">
          <p className="font-semibold">{user?.name}</p>
          <p className="mt-1 text-sm text-slate-400">
            {user?.role}
          </p>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-slate-700 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-red-400 hover:bg-slate-800"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-4 bg-white px-6 py-4 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-700 lg:hidden"
          >
            <Menu size={24} />
          </button>

          <h2 className="font-semibold text-gray-700">
            Subscription Management Platform
          </h2>
        </header>

        <main className="p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default SidebarLayout
