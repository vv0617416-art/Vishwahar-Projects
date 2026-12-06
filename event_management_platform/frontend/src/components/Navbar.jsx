import { Link, useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('currentBooking')
    navigate('/')
  }

  return (
    <nav className="bg-blue-700 text-white px-8 py-4 flex flex-wrap items-center justify-between gap-4">

      <h1 className="text-xl font-bold">
        Event Management
      </h1>

      <div className="flex flex-wrap items-center gap-5">

        {user.role === 'Admin' ? (
          <>
            <Link to="/admin-dashboard">
              Dashboard
            </Link>

            <Link to="/admin-events">
              Manage Events
            </Link>
          </>
        ) : (
          <>
            <Link to="/customer-dashboard">
              Dashboard
            </Link>

            <Link to="/events">
              Events
            </Link>

            <Link to="/my-bookings">
              My Bookings
            </Link>

            <Link to="/notifications">
              Notifications
            </Link>
          </>
        )}

        <button
          onClick={handleLogout}
          className="bg-white text-blue-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100"
        >
          Logout
        </button>

      </div>
    </nav>
  )
}

export default Navbar