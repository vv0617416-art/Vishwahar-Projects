import { Link } from 'react-router-dom'

function CustomerDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const dashboardCards = [
    {
      title: 'Explore Events',
      description: 'Discover exciting upcoming events and book your tickets.',
      icon: '🎫',
      path: '/events',
      button: 'Explore Events',
      gradient: 'from-blue-500 to-indigo-600',
      light: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: 'My Bookings',
      description: 'View your booking history and check your ticket details.',
      icon: '📋',
      path: '/my-bookings',
      button: 'View Bookings',
      gradient: 'from-emerald-500 to-green-600',
      light: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      title: 'Notifications',
      description: 'Stay updated with your booking and payment notifications.',
      icon: '🔔',
      path: '/notifications',
      button: 'View Notifications',
      gradient: 'from-purple-500 to-violet-600',
      light: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-100 p-5 md:p-8 lg:p-10">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest">
            Customer Portal
          </p>

          <h1 className="text-3xl font-bold text-slate-800 mt-2">
            Dashboard
          </h1>

          <p className="text-slate-500 mt-1">
            Manage your events and bookings in one place.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-xl shadow-sm border border-slate-200">
          <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold">
            {(user.name || 'U').charAt(0).toUpperCase()}
          </div>

          <div>
            <p className="font-semibold text-slate-800">
              {user.name || 'Customer'}
            </p>
            <p className="text-xs text-slate-500">
              Customer Account
            </p>
          </div>
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-8 md:p-10 mb-9 shadow-lg">

        <div className="relative z-10 max-w-2xl">
          <p className="text-blue-200 font-medium mb-3">
            Welcome back!
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Hello, {user.name || 'Customer'}!
          </h2>

          <p className="text-blue-100 text-base md:text-lg leading-relaxed mb-7">
            Discover amazing events, book your favourite experiences,
            and manage all your bookings easily.
          </p>

          <Link
            to="/events"
            className="inline-flex items-center gap-2 bg-white text-blue-700 font-semibold px-6 py-3 rounded-xl hover:bg-blue-50 transition shadow-md"
          >
            Explore Events
            <span>→</span>
          </Link>
        </div>

        <div className="absolute -right-10 -top-16 w-72 h-72 rounded-full bg-white opacity-10" />
        <div className="absolute right-24 -bottom-28 w-64 h-64 rounded-full bg-white opacity-10" />

        <div className="hidden lg:block absolute right-20 top-1/2 -translate-y-1/2 text-8xl opacity-30">
          🎉
        </div>
      </div>

      {/* Quick Access */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Quick Access
        </h2>

        <p className="text-slate-500 mt-1">
          Everything you need is just one click away.
        </p>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        {dashboardCards.map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className={`w-16 h-16 ${card.light} rounded-2xl flex items-center justify-center text-3xl mb-6`}>
              {card.icon}
            </div>

            <h3 className="text-xl font-bold text-slate-800 mb-3">
              {card.title}
            </h3>

            <p className="text-slate-500 leading-relaxed min-h-14 mb-7">
              {card.description}
            </p>

            <Link
              to={card.path}
              className={`inline-flex items-center justify-center gap-2 w-full bg-gradient-to-r ${card.gradient} text-white font-semibold py-3 px-5 rounded-xl hover:opacity-90 transition`}
            >
              {card.button}
              <span>→</span>
            </Link>
          </div>
        ))}

      </div>

      {/* Bottom Information */}
      <div className="mt-9 bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">

        <div>
          <h3 className="font-bold text-slate-800">
            Ready for your next experience?
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            Find an event that interests you and reserve your tickets.
          </p>
        </div>

        <Link
          to="/events"
          className="text-blue-600 font-semibold hover:text-blue-800 transition"
        >
          Browse Events →
        </Link>

      </div>

    </div>
  )
}

export default CustomerDashboard