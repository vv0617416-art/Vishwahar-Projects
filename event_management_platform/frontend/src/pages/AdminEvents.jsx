import { useEffect, useState } from 'react'
import api from '../api/axios'

function AdminEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [editId, setEditId] = useState(null)

  const initialForm = {
    name: '',
    description: '',
    venue: '',
    date: '',
    time: '',
    ticket_price: '',
    total_tickets: '',
  }

  const [form, setForm] = useState(initialForm)

  const fetchEvents = async () => {
    try {
      const response = await api.get('/eventservice/events/')
      setEvents(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError('Unable to load events.')
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    const eventData = {
      ...form,
      ticket_price: Number(form.ticket_price),
      total_tickets: Number(form.total_tickets),
    }

    try {
      if (editId) {
        await api.put(`/eventservice/events/${editId}`, eventData)
        setMessage('Event updated successfully!')
      } else {
        await api.post('/eventservice/events/', eventData)
        setMessage('Event created successfully!')
      }

      setForm(initialForm)
      setEditId(null)
      await fetchEvents()
    } catch (err) {
      setError(err.response?.data?.detail || 'Operation failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (event) => {
    setEditId(event.id)

    setForm({
      name: event.name,
      description: event.description,
      venue: event.venue,
      date: String(event.date).slice(0, 10),
      time: String(event.time).slice(0, 5),
      ticket_price: event.ticket_price,
      total_tickets: event.total_tickets,
    })

    setMessage('')
    setError('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancel = async (eventId) => {
    const confirmCancel = window.confirm(
      'Are you sure you want to cancel this event?'
    )

    if (!confirmCancel) return

    setError('')
    setMessage('')

    try {
      await api.delete(`/eventservice/events/${eventId}`)
      setMessage('Event cancelled successfully!')
      await fetchEvents()
    } catch (err) {
      setError(err.response?.data?.detail || 'Event cancellation failed.')
    }
  }

  const handleReset = () => {
    setForm(initialForm)
    setEditId(null)
    setMessage('')
    setError('')
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      <h1 className="text-3xl font-bold mb-2">
        Manage Events
      </h1>

      <p className="text-gray-500 mb-8">
        Create, update and cancel events
      </p>

      <div className="bg-white p-6 rounded-xl shadow mb-10">

        <h2 className="text-xl font-bold mb-6">
          {editId ? 'Update Event' : 'Create New Event'}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Event Name"
            className="border rounded-lg p-3"
            required
          />

          <input
            name="venue"
            value={form.venue}
            onChange={handleChange}
            placeholder="Venue"
            className="border rounded-lg p-3"
            required
          />

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Event Description"
            className="border rounded-lg p-3 md:col-span-2"
            required
          />

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            className="border rounded-lg p-3"
            required
          />

          <input
            type="time"
            name="time"
            value={form.time}
            onChange={handleChange}
            className="border rounded-lg p-3"
            required
          />

          <input
            type="number"
            name="ticket_price"
            value={form.ticket_price}
            onChange={handleChange}
            placeholder="Ticket Price"
            min="0"
            className="border rounded-lg p-3"
            required
          />

          <input
            type="number"
            name="total_tickets"
            value={form.total_tickets}
            onChange={handleChange}
            placeholder="Total Tickets"
            min="1"
            className="border rounded-lg p-3"
            required
          />

          <div className="md:col-span-2 flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : editId
                  ? 'Update Event'
                  : 'Create Event'}
            </button>

            {editId && (
              <button
                type="button"
                onClick={handleReset}
                className="bg-gray-500 text-white px-6 py-3 rounded-lg"
              >
                Cancel Edit
              </button>
            )}

          </div>
        </form>

        {message && (
          <p className="text-green-600 mt-4">{message}</p>
        )}

        {error && (
          <p className="text-red-600 mt-4">{error}</p>
        )}

      </div>

      <h2 className="text-2xl font-bold mb-5">
        Existing Events
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {events.map((event) => (
          <div
            key={event.id}
            className="bg-white p-6 rounded-xl shadow"
          >

            <h3 className="text-xl font-bold text-blue-600 mb-3">
              {event.name}
            </h3>

            <p>Venue: {event.venue}</p>
            <p>Date: {event.date}</p>
            <p>Price: ₹{event.ticket_price}</p>
            <p>Available Tickets: {event.available_tickets}</p>
            <p>Status: {event.status}</p>

            {event.status === 'Published' && (
              <div className="flex gap-3 mt-5">

                <button
                  onClick={() => handleEdit(event)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleCancel(event.id)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg"
                >
                  Cancel Event
                </button>

              </div>
            )}

          </div>
        ))}

      </div>
    </div>
  )
}

export default AdminEvents