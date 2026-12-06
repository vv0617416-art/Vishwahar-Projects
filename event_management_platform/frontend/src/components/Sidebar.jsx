import { NavLink, useNavigate } from 'react-router-dom'

function Sidebar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const isAdmin = user.role === 'Admin'

  const adminLinks = [
    { name: 'Dashboard', path: '/admin-dashboard', icon: '📊' },
    { name: 'Analytics', path: '/admin-analytics', icon: '📈' },
    { name: 'Manage Events', path: '/admin-events', icon: '📅' },
    { name: 'Customers', path: '/customers', icon: '👥' },
    { name: 'All Bookings', path: '/admin-bookings', icon: '📋' },
    { name: 'All Payments', path: '/admin-payments', icon: '💳' },
  ]

  const customerLinks = [
    { name: 'Dashboard', path: '/customer-dashboard', icon: '🏠' },
    { name: 'Explore Events', path: '/events', icon: '🎫' },
    { name: 'My Bookings', path: '/my-bookings', icon: '📋' },
    { name: 'Notifications', path: '/notifications', icon: '🔔' },
  ]

  const links = isAdmin ? adminLinks : customerLinks

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('currentBooking')
    navigate('/')
  }

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col p-5 shrink-0">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-white">
          Event<span className="text-blue-400">Hub</span>
        </h1>

        <p className="text-slate-400 text-sm mt-1">
          Event Management System
        </p>
      </div>

      <div className="mb-6">
        <p className="text-xs uppercase tracking-wider text-slate-500 mb-3">
          {isAdmin ? 'Admin Panel' : 'Customer Panel'}
        </p>

        <div className="bg-slate-800 rounded-lg p-3">
          <p className="font-semibold">{user.name || 'User'}</p>
          <p className="text-sm text-blue-400">{user.role}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <span>{link.icon}</span>
            <span className="font-medium">{link.name}</span>
          </NavLink>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="w-full text-left px-4 py-3 rounded-lg text-red-400 hover:bg-red-500 hover:text-white transition"
      >
        🚪 Logout
      </button>
    </aside>
  )
}

export default Sidebar