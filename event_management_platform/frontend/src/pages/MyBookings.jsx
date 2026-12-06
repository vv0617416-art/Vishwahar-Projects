import { useEffect, useState } from 'react'
import api from '../api/axios'

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await api.get('/bookingservice/bookings/my')

        setBookings(
          Array.isArray(response.data) ? response.data : []
        )
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Unable to load bookings.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        My Bookings
      </h1>

      <p className="text-gray-500 mb-8">
        View your booking history
      </p>

      {loading && <p>Loading bookings...</p>}

      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <p>No bookings found.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white p-6 rounded-xl shadow"
          >
            <h2 className="text-xl font-bold text-blue-600 mb-4">
              Booking #{booking.id}
            </h2>

            <div className="space-y-3 text-gray-700">
              <p>
                <strong>Event ID:</strong> {booking.event_id}
              </p>

              <p>
                <strong>Quantity:</strong> {booking.quantity}
              </p>

              <p>
                <strong>Total Amount:</strong> ₹{booking.total_amount}
              </p>

              <p>
                <strong>Booking Reference:</strong>{' '}
                {booking.booking_reference}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                <span className="font-semibold text-blue-600">
                  {booking.status}
                </span>
              </p>

              <p>
                <strong>Created At:</strong>{' '}
                {booking.created_at
                  ? new Date(booking.created_at).toLocaleString()
                  : 'N/A'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MyBookings