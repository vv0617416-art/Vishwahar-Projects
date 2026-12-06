import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import EventCard from '../components/EventCard'

function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()

  const fetchEvents = async () => {
    try {
      const response = await api.get('/eventservice/events/')
      setEvents(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError('Unable to load events.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const handleBooking = async (eventId, quantity) => {
    setBookingLoading(true)
    setError('')

    try {
      const response = await api.post('/bookingservice/bookings/', {
        event_id: eventId,
        quantity,
      })

      localStorage.setItem(
        'currentBooking',
        JSON.stringify(response.data)
      )

      navigate('/payment')
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Booking failed. Please try again.'
      )
    } finally {
      setBookingLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        Available Events
      </h1>

      <p className="text-gray-500 mb-8">
        Explore and book upcoming events
      </p>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      {loading && <p>Loading events...</p>}

      {!loading && events.length === 0 && !error && (
        <p>No events available.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onBook={handleBooking}
            loading={bookingLoading}
          />
        ))}
      </div>
    </div>
  )
}

export default Events