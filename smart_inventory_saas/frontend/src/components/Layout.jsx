
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Boxes,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Bell,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Inventory', path: '/inventory', icon: Package },
  { name: 'Orders', path: '/orders', icon: ShoppingCart },
  { name: 'Notifications', path: '/notifications', icon: Bell },
]

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  const email = localStorage.getItem('user_email') || ''
  const storedRole = localStorage.getItem('user_role') || 'Staff'

  const role =
    storedRole.toLowerCase() === 'admin'
      ? 'Administrator'
      : 'Staff'

  function logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_email')
    localStorage.removeItem('user_role')
    navigate('/', { replace: true })
  }

  function renderNavigation() {
    return navigation.map((item) => {
      const Icon = item.icon

      return (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={() => setMobileMenuOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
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
    })
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-slate-950 text-white lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
          <div className="rounded-lg bg-blue-600 p-2">
            <Boxes size={24} />
          </div>

          <div>
            <h1 className="text-lg font-bold">StockFlow</h1>
            <p className="text-xs text-slate-400">
              Inventory Management
            </p>
          </div>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {renderNavigation()}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-4">
          <div className="mb-4 truncate px-2 text-sm text-slate-400">
            {email}
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="relative flex h-full w-72 flex-col bg-slate-950 text-white">
            <div className="flex h-20 items-center justify-between border-b border-slate-800 px-5">
              <div className="flex items-center gap-3">
                <Boxes size={24} />
                <span className="font-bold">StockFlow</span>
              </div>

              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={22} />
              </button>
            </div>

            <nav className="space-y-2 p-4">
              {renderNavigation()}
            </nav>

            <div className="mt-auto border-t border-slate-800 p-5">
              <p className="mb-3 truncate text-sm text-slate-400">
                {email}
              </p>

              <button
                onClick={logout}
                className="flex items-center gap-3 text-slate-300"
              >
                <LogOut size={19} />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={23} />
            </button>

            <span className="font-semibold text-slate-800">
              Smart Inventory SaaS
            </span>
          </div>

          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {role}
            </p>
            <p className="text-xs text-slate-500">{email}</p>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
