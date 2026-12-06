
import { useEffect, useState } from 'react'
import api from '../services/api'

export default function AgentTickets() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await api.get('/tickets/')
        const data = response.data

        setTickets(
          Array.isArray(data) ? data : data.tickets || data.items || []
        )
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Failed to load assigned tickets.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchTickets()
  }, [])

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">My Tickets</h1>
      <p className="mb-6 text-gray-500">
        View your assigned support tickets.
      </p>

      {loading && <p>Loading tickets...</p>}

      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && tickets.length === 0 && (
        <div className="rounded-lg border bg-white p-6 text-gray-500">
          No tickets found.
        </div>
      )}

      {!loading && !error && tickets.length > 0 && (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Ticket ID</th>
                <th className="p-3">Title</th>
                <th className="p-3">Status</th>
                <th className="p-3">Priority</th>
                <th className="p-3">Category</th>
              </tr>
            </thead>

            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="border-t">
                  <td className="p-3">{ticket.id}</td>
                  <td className="p-3">{ticket.title}</td>
                  <td className="p-3">{ticket.status || '-'}</td>
                  <td className="p-3">{ticket.priority || '-'}</td>
                  <td className="p-3">{ticket.category || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
