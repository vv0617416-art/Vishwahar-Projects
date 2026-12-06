
import { useEffect, useState } from 'react'
import { RefreshCw, Ticket } from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

export default function CustomerTickets() {
  const [tickets, setTickets] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  const loadTickets = async () => {
    setLoading(true)

    try {
      const response = await api.get('/tickets/', {
        params: { page: 1, page_size: 100 },
      })
      setTickets(response.data)
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Unable to load tickets.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTickets()
  }, [])

  const filteredTickets =
    filter === 'all'
      ? tickets
      : tickets.filter((ticket) => ticket.status === filter)

  const statusClass = (status) => {
    const classes = {
      open: 'bg-blue-100 text-blue-700',
      in_progress: 'bg-amber-100 text-amber-700',
      resolved: 'bg-emerald-100 text-emerald-700',
      closed: 'bg-slate-200 text-slate-700',
    }

    return classes[status] || 'bg-slate-100 text-slate-700'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            My Tickets
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and track your support requests.
          </p>
        </div>

        <button
          onClick={loadTickets}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm text-slate-600">
          Total tickets: <strong>{tickets.length}</strong>
        </p>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Tickets</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading tickets...
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="p-12 text-center">
            <Ticket size={40} className="mx-auto mb-3 text-slate-300" />
            <h2 className="font-semibold text-slate-700">
              No tickets found
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your tickets will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="px-5 py-3 font-medium">Ticket</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Priority</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {ticket.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        ID: #{ticket.id}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm capitalize text-slate-600">
                      {ticket.category}
                    </td>
                    <td className="px-5 py-4 text-sm capitalize text-slate-600">
                      {ticket.priority}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(ticket.status)}`}
                      >
                        {ticket.status.replaceAll('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {ticket.created_at
                        ? new Date(ticket.created_at).toLocaleDateString()
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
