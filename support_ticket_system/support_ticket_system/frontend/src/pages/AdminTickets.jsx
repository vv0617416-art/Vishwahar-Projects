
import { useEffect, useState } from 'react'
import { RefreshCw, Search, Ticket } from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

export default function AdminTickets() {
  const [tickets, setTickets] = useState([])
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    loadTickets()
  }, [])

  async function loadTickets() {
    setLoading(true)

    try {
      const [ticketResponse, agentResponse] = await Promise.all([
        api.get('/tickets/', {
          params: { page: 1, page_size: 100 },
        }),
        api.get('/auth/agents'),
      ])

      setTickets(ticketResponse.data)
      setAgents(agentResponse.data)
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Unable to load tickets.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(ticketId, newStatus) {
    setUpdatingId(ticketId)

    try {
      await api.patch(`/tickets/${ticketId}`, {
        status: newStatus,
      })

      toast.success(`Ticket #${ticketId} status updated.`)
      await loadTickets()
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          'Unable to update ticket status.',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  async function assignAgent(ticketId, agentId) {
    setUpdatingId(ticketId)

    try {
      await api.patch(`/tickets/${ticketId}/assignment`, {
        assigned_agent_id: agentId ? Number(agentId) : null,
      })

      toast.success(`Ticket #${ticketId} assignment updated.`)
      await loadTickets()
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Unable to assign agent.',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredTickets = tickets.filter((ticket) => {
    const matchesStatus =
      statusFilter === 'all' || ticket.status === statusFilter

    const searchText =
      `${ticket.id} ${ticket.title} ${ticket.category}`.toLowerCase()

    return matchesStatus && searchText.includes(search.toLowerCase())
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            All Tickets
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search tickets, update status, and assign agents.
          </p>
        </div>

        <button
          onClick={loadTickets}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border bg-white p-4 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-lg border px-3">
          <Search size={17} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ticket ID, title, or category"
            className="w-full py-2 outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border bg-white px-3 py-2"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            Ticket Management
          </h2>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
            {filteredTickets.length} tickets
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading tickets...
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            <Ticket size={36} className="mx-auto mb-3 text-slate-300" />
            No tickets found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead>
                <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-4">Ticket</th>
                  <th className="px-4 py-4">Priority</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Assign Agent</th>
                  <th className="px-4 py-4">Update Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-800">
                        #{ticket.id} — {ticket.title}
                      </p>
                      <p className="mt-1 text-xs capitalize text-slate-500">
                        {ticket.category}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm capitalize">
                      {ticket.priority}
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                        {ticket.status.replaceAll('_', ' ')}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <select
                        value={ticket.assigned_agent_id ?? ''}
                        disabled={
                          updatingId === ticket.id ||
                          ['resolved', 'closed'].includes(ticket.status)
                        }
                        onChange={(e) =>
                          assignAgent(ticket.id, e.target.value)
                        }
                        className="rounded-lg border bg-white px-3 py-2 text-sm disabled:opacity-50"
                      >
                        <option value="">Unassigned</option>
                        {agents.map((agent) => (
                          <option key={agent.id} value={agent.id}>
                            {agent.name} (#{agent.id})
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-4">
                      <select
                        value={ticket.status}
                        disabled={updatingId === ticket.id}
                        onChange={(e) =>
                          updateStatus(ticket.id, e.target.value)
                        }
                        className="rounded-lg border bg-white px-3 py-2 text-sm disabled:opacity-50"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
