import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dashboardAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { isPast, format } from 'date-fns'
import { MapPin, Calendar, Users, IndianRupee, Star, Home } from 'lucide-react'

export default function GuestDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('upcoming')

  useEffect(() => {
    dashboardAPI.guest()
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-sand-400 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const bookings = data?.booking_history || []
  const upcoming = bookings.filter((b) => b.status === 'confirmed' && !isPast(new Date(b.check_out_date)))
  const past = bookings.filter((b) => isPast(new Date(b.check_out_date)))
  const displayBookings = activeTab === 'upcoming' ? upcoming : past

  const statusColor = (status) => {
    if (status === 'confirmed') return 'bg-emerald-100 text-emerald-700'
    if (status === 'canceled') return 'bg-red-100 text-red-700'
    if (status === 'completed') return 'bg-blue-100 text-blue-700'
    return 'bg-amber-100 text-amber-700'
  }

  return (
    <div className="min-h-screen py-8">
      <div className="page-container max-w-3xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-medium text-stone-800 mb-1">My Trips</h1>
          <p className="text-stone-400 text-sm">{user?.email}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Bookings', value: data?.total_bookings ?? 0 },
            { label: 'Upcoming Trips', value: data?.upcoming_trips ?? 0 },
            { label: 'Past Trips', value: past.length },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-sand-100 p-5 text-center">
              <div className="font-display text-3xl font-medium text-stone-800 mb-1">{s.value}</div>
              <div className="text-xs text-stone-400">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[['upcoming', `Upcoming (${upcoming.length})`], ['past', `Past (${past.length})`]].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                activeTab === key
                  ? 'bg-stone-800 text-white'
                  : 'bg-white border border-sand-200 text-stone-500 hover:bg-sand-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Booking List */}
        {displayBookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-sand-100 p-12 text-center">
            <Home size={32} className="text-sand-300 mx-auto mb-3" />
            <p className="text-stone-400 mb-4 text-sm">
              {activeTab === 'upcoming' ? 'No upcoming trips' : 'No past trips'}
            </p>
            <Link to="/properties" className="btn-primary text-sm">
              Explore Properties
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {displayBookings.map((b) => {
              const canReview = isPast(new Date(b.check_out_date)) && b.status === 'confirmed'
              return (
                <div key={b.id} className="bg-white rounded-2xl border border-sand-100 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-xs text-stone-400 mb-0.5">Booking #{b.id}</p>
                      {/* FIX: Now shows actual property title */}
                      <h3 className="font-display text-lg font-medium text-stone-800">
                        {b.property_title || `Property #${b.property_id}`}
                      </h3>
                      {b.property_location && (
                        <span className="flex items-center gap-1 text-stone-400 text-xs mt-0.5">
                          <MapPin size={11} />{b.property_location}
                        </span>
                      )}
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor(b.status)}`}>
                      {b.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs text-stone-500 mb-3">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={12} className="text-sand-400" />
                      <span>{b.check_in_date} → {b.check_out_date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users size={12} className="text-sand-400" />
                      <span>{b.guest_count || 1} guests</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <IndianRupee size={12} className="text-sand-400" />
                      <span className="font-medium text-stone-700">₹{b.total_amount?.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-sand-50">
                    <Link to={`/properties/${b.property_id}`}
                      className="text-xs text-stone-500 hover:text-stone-700 border border-sand-200 rounded-lg px-3 py-1.5 transition-colors">
                      View Property
                    </Link>
                    {canReview && (
                      <Link to={`/review/${b.id}`}
                        className="text-xs text-sand-600 hover:text-sand-800 border border-sand-300 rounded-lg px-3 py-1.5 flex items-center gap-1 transition-colors">
                        <Star size={11} /> Leave a Review
                      </Link>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
