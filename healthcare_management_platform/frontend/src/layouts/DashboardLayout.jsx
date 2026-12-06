
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  const links = {
    Admin: [
      { name: 'Dashboard', path: '/admin' },
      { name: 'Manage Doctors', path: '/admin/doctors' },
      { name: 'Manage Customers', path: '/admin/customers' },
      { name: 'All Appointments', path: '/admin/appointments' },
      { name: 'Medical Records', path: '/admin/medical-records' },
      { name: 'Notifications', path: '/admin/notifications' },
    ],
    Doctor: [
      { name: 'Dashboard', path: '/doctor' },
      { name: 'Medical Records', path: '/doctor/medical-records' },
    ],
    Patient: [
      { name: 'Dashboard', path: '/patient' },
      { name: 'Book Appointment', path: '/patient/book-appointment' },
      { name: 'My Appointments', path: '/patient/my-appointments' },
      { name: 'My Medical Records', path: '/patient/medical-records' },
    ],
  }

  const navigation = links[user?.role] || []

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="flex w-64 flex-col bg-slate-900 text-white">

        <div className="border-b border-slate-700 p-6">
          <h1 className="text-2xl font-bold text-blue-400">
            HealthCare
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Management Platform
          </p>
        </div>

        <div className="border-b border-slate-700 p-5">
          <p className="font-semibold">{user?.full_name}</p>
          <p className="mt-1 text-sm text-blue-400">
            {user?.role}
          </p>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-700 p-4">
          <button
            onClick={handleLogout}
            className="w-full rounded-lg bg-red-600 px-4 py-3 font-semibold hover:bg-red-700"
          >
            Logout
          </button>
        </div>

      </aside>

      <main className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b bg-white px-8 py-5">
          <h2 className="text-xl font-semibold text-slate-800">
            Healthcare Dashboard
          </h2>
          <span className="text-sm text-slate-600">
            {user?.email}
          </span>
        </header>

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default DashboardLayout
