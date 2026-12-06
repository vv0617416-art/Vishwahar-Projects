import { useState } from 'react'

function EventCard({ event, onBook, loading }) {
  const [quantity, setQuantity] = useState(1)

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-bold text-blue-600 mb-3">
        {event.name}
      </h2>

      <p className="text-gray-600 mb-3">{event.description}</p>

      <div className="space-y-2 text-gray-700">
        <p><strong>Venue:</strong> {event.venue}</p>
        <p><strong>Date:</strong> {event.date}</p>
        <p><strong>Time:</strong> {event.time}</p>
        <p><strong>Ticket Price:</strong> ₹{event.ticket_price}</p>
        <p><strong>Available Tickets:</strong> {event.available_tickets}</p>
      </div>

      <div className="mt-5">
        <label className="block mb-2 font-medium">Ticket Quantity</label>

        <input
          type="number"
          min="1"
          max={event.available_tickets}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="w-full border rounded-lg px-4 py-2"
        />

        <button
          onClick={() => onBook(event.id, quantity)}
          disabled={
            loading ||
            quantity < 1 ||
            quantity > event.available_tickets
          }
          className="w-full mt-4 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Booking...' : 'Book Now'}
        </button>
      </div>
    </div>
  )
}

export default EventCard