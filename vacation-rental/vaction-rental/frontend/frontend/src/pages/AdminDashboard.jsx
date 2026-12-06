import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const TABS = ['Overview', 'Users', 'Properties', 'Bookings', 'Reviews']

export default function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('Overview')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [properties, setProperties] = useState([])
  const [bookings, setBookings] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadStats()
  }, [])

  useEffect(() => {
    if (tab === 'Users' && users.length === 0) loadUsers()
    if (tab === 'Properties' && properties.length === 0) loadProperties()
    if (tab === 'Bookings' && bookings.length === 0) loadBookings()
    if (tab === 'Reviews' && reviews.length === 0) loadReviews()
  }, [tab])

  const loadStats = async () => {
    try {
      const res = await adminAPI.stats()
      setStats(res.data)
    } catch {
      toast.error('Failed to load stats')
    }
  }

  const loadUsers = async () => {
    setLoading(true)
    try {
      const res = await adminAPI.users()
      setUsers(res.data)
    } catch {
      toast.error('Failed to load users')
    } finally { setLoading(false) }
  }

  const loadProperties = async () => {
    setLoading(true)
    try {
      const res = await adminAPI.properties()
      setProperties(res.data)
    } catch {
      toast.error('Failed to load properties')
    } finally { setLoading(false) }
  }

  const loadBookings = async () => {
    setLoading(true)
    try {
      const res = await adminAPI.bookings()
      setBookings(res.data)
    } catch {
      toast.error('Failed to load bookings')
    } finally { setLoading(false) }
  }

  const loadReviews = async () => {
    setLoading(true)
    try {
      const res = await adminAPI.reviews()
      setReviews(res.data)
    } catch {
      toast.error('Failed to load reviews')
    } finally { setLoading(false) }
  }

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return
    try {
      await adminAPI.deleteUser(id)
      setUsers(users.filter(u => u.id !== id))
      loadStats()
      toast.success('User deleted')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed')
    }
  }

  const deleteProperty = async (id) => {
    if (!confirm('Delete this property?')) return
    try {
      await adminAPI.deleteProperty(id)
      setProperties(properties.filter(p => p.id !== id))
      loadStats()
      toast.success('Property deleted')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed')
    }
  }

  const deleteReview = async (id) => {
    if (!confirm('Delete this review?')) return
    try {
      await adminAPI.deleteReview(id)
      setReviews(reviews.filter(r => r.id !== id))
      loadStats()
      toast.success('Review deleted')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed')
    }
  }

  return (
    <div className="min-h-screen bg-yellow-50">
      {/* Header */}
      <div className="bg-gray-900 text-white px-6 py-5">
        <h1 className="text-xl font-semibold">Admin Dashboard</h1>
        <p className="text-gray-400 text-sm mt-0.5">Logged in as {user?.email}</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-black-200 bg-white px-6">
        <div className="flex gap-1">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === t
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 max-w-6xl mx-auto">

        {/* OVERVIEW */}
        {tab === 'Overview' && (
          <div>
            <h2 className="text-lg font-medium text-red-800 mb-4">Site Overview</h2>
            {stats ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Users', value: stats.total_users },
                  { label: 'Hosts', value: stats.total_hosts },
                  { label: 'Guests', value: stats.total_guests },
                  { label: 'Properties', value: stats.total_properties },
                  { label: 'Bookings', value: stats.total_bookings },
                  { label: 'Reviews', value: stats.total_reviews },
                  { label: 'Revenue (paid)', value: `₹${stats.total_revenue?.toLocaleString()}` },
                ].map(s => (
                  <div key={s.label} className="bg-white border border-gray-200 rounded p-4">
                    <p className="text-2xl font-semibold text-gray-900">{s.value}</p>
                    <p className="text-sm text-gray-500 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Loading...</p>
            )}
          </div>
        )}

        {/* USERS */}
        {tab === 'Users' && (
          <div>
            <h2 className="text-lg font-medium text-red-800 mb-4">All Users ({users.length})</h2>
            {loading ? <p className="text-gray-500">Loading...</p> : (
              <div className="bg-white border border-gray-200 rounded overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">ID</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Role</th>
                      <th className="px-4 py-3 font-medium">Created</th>
                      <th className="px-4 py-3 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-500">{u.id}</td>
                        <td className="px-4 py-3 text-gray-900">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                            u.role === 'host' ? 'bg-blue-100 text-blue-700' :
                            'bg-green-100 text-green-700'
                          }`}>{u.role}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'}</td>
                        <td className="px-4 py-3">
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => deleteUser(u.id)}
                              className="text-red-600 hover:text-red-800 text-xs font-medium"
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && <p className="text-center text-gray-400 py-8">No users found</p>}
              </div>
            )}
          </div>
        )}

        {/* PROPERTIES */}
        {tab === 'Properties' && (
          <div>
            <h2 className="text-lg font-medium text-gray-800 mb-4">All Properties ({properties.length})</h2>
            {loading ? <p className="text-gray-500">Loading...</p> : (
              <div className="bg-white border border-gray-200 rounded overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">ID</th>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Location</th>
                      <th className="px-4 py-3 font-medium">Price/night</th>
                      <th className="px-4 py-3 font-medium">Host ID</th>
                      <th className="px-4 py-3 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {properties.map(p => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-500">{p.id}</td>
                        <td className="px-4 py-3 text-gray-900">{p.title}</td>
                        <td className="px-4 py-3 text-gray-500">{p.location}</td>
                        <td className="px-4 py-3 text-gray-900">₹{p.price_per_night}</td>
                        <td className="px-4 py-3 text-gray-500">{p.host_id}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => deleteProperty(p.id)}
                            className="text-red-600 hover:text-red-800 text-xs font-medium"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {properties.length === 0 && <p className="text-center text-gray-400 py-8">No properties found</p>}
              </div>
            )}
          </div>
        )}

        {/* BOOKINGS */}
        {tab === 'Bookings' && (
          <div>
            <h2 className="text-lg font-medium text-gray-800 mb-4">All Bookings ({bookings.length})</h2>
            {loading ? <p className="text-gray-500">Loading...</p> : (
              <div className="bg-white border border-gray-200 rounded overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">ID</th>
                      <th className="px-4 py-3 font-medium">Property</th>
                      <th className="px-4 py-3 font-medium">Guest</th>
                      <th className="px-4 py-3 font-medium">Check-in</th>
                      <th className="px-4 py-3 font-medium">Check-out</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {bookings.map(b => (
                      <tr key={b.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-500">{b.id}</td>
                        <td className="px-4 py-3 text-gray-500">#{b.property_id}</td>
                        <td className="px-4 py-3 text-gray-500">#{b.guest_id}</td>
                        <td className="px-4 py-3 text-gray-700">{b.check_in_date}</td>
                        <td className="px-4 py-3 text-gray-700">{b.check_out_date}</td>
                        <td className="px-4 py-3 text-gray-900">₹{b.total_amount}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            b.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                            b.status === 'canceled' ? 'bg-red-100 text-red-700' :
                            b.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>{b.status}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            b.payment_status === 'paid' ? 'bg-green-100 text-green-700' :
                            b.payment_status === 'failed' ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>{b.payment_status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {bookings.length === 0 && <p className="text-center text-gray-400 py-8">No bookings found</p>}
              </div>
            )}
          </div>
        )}

        {/* REVIEWS */}
        {tab === 'Reviews' && (
          <div>
            <h2 className="text-lg font-medium text-gray-800 mb-4">All Reviews ({reviews.length})</h2>
            {loading ? <p className="text-gray-500">Loading...</p> : (
              <div className="bg-white border border-gray-200 rounded overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">ID</th>
                      <th className="px-4 py-3 font-medium">Property</th>
                      <th className="px-4 py-3 font-medium">Guest</th>
                      <th className="px-4 py-3 font-medium">Rating</th>
                      <th className="px-4 py-3 font-medium">Comment</th>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reviews.map(r => (
                      <tr key={r.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-500">{r.id}</td>
                        <td className="px-4 py-3 text-gray-500">#{r.property_id}</td>
                        <td className="px-4 py-3 text-gray-500">#{r.guest_id}</td>
                        <td className="px-4 py-3 text-yellow-600 font-medium">{'★'.repeat(r.rating)}</td>
                        <td className="px-4 py-3 text-gray-700 max-w-xs truncate">{r.comment || '-'}</td>
                        <td className="px-4 py-3 text-gray-500">{r.created_at ? new Date(r.created_at).toLocaleDateString() : '-'}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => deleteReview(r.id)}
                            className="text-red-600 hover:text-red-800 text-xs font-medium"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {reviews.length === 0 && <p className="text-center text-gray-400 py-8">No reviews found</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
