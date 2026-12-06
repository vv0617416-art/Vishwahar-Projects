import { useEffect, useState } from 'react'
import api from '../api/axios'

function AllBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await api.get('/bookingservice/bookings/')
        setBookings(response.data)
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load bookings.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()
  }, [])

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-700'
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'Cancelled':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          All Bookings
        </h1>

        <p className="text-slate-500 mt-2">
          View all customer booking details.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-6">
        <p className="text-slate-500 font-medium">
          Total Bookings
        </p>

        <p className="text-3xl font-bold text-blue-600 mt-2">
          {bookings.length}
        </p>
      </div>

      {loading && (
        <p className="text-slate-500">Loading bookings...</p>
      )}

      {error && (
        <p className="bg-red-50 text-red-600 p-4 rounded-lg">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">

          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-4">Booking ID</th>
                <th className="p-4">Reference</th>
                <th className="p-4">Customer ID</th>
                <th className="p-4">Event ID</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="p-4 font-semibold">
                    #{booking.id}
                  </td>

                  <td className="p-4 text-sm">
                    {booking.booking_reference}
                  </td>

                  <td className="p-4">
                    {booking.user_id}
                  </td>

                  <td className="p-4">
                    {booking.event_id}
                  </td>

                  <td className="p-4">
                    {booking.quantity}
                  </td>

                  <td className="p-4 font-semibold">
                    ₹{booking.total_amount}
                  </td>

                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>

                  <td className="p-4 text-sm text-slate-500">
                    {booking.created_at
                      ? new Date(booking.created_at).toLocaleDateString()
                      : '-'}
                  </td>
                </tr>
              ))}

              {bookings.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="p-8 text-center text-slate-500"
                  >
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

        </div>
      )}
    </div>
  )
}

export default AllBookings