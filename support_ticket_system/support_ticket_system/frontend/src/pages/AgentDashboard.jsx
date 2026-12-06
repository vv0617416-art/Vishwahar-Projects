
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Ticket,
  Clock,
  CheckCircle,
  RefreshCw,
  LogOut,
  Search,
  X,
  Eye,
  ClipboardCheck,
} from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

const STATUSES = ['open', 'in_progress', 'resolved', 'closed']

export default function AgentDashboard() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [updatingId, setUpdatingId] = useState(null)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [newStatus, setNewStatus] = useState('in_progress')
  const [resolutionNotes, setResolutionNotes] = useState('')

  useEffect(() => {
    if (!localStorage.getItem('access_token')) {
      navigate('/')
      return
    }

    loadDashboard()
  }, [])

  async function loadDashboard() {
    setLoading(true)

    try {
      const [userResponse, ticketsResponse] = await Promise.all([
        api.get('/auth/me'),
        api.get('/tickets/', {
          params: { page: 1, page_size: 100 },
        }),
      ])

      const currentUser = userResponse.data

      if (currentUser.role !== 'agent') {
        toast.error('Agent access required.')

        if (currentUser.role === 'admin') navigate('/admin')
        else navigate('/dashboard')

        return
      }

      setUser(currentUser)
      setTickets(ticketsResponse.data)
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('user')
        navigate('/')
      } else {
        toast.error(
          error.response?.data?.detail ||
            'Unable to load agent dashboard.',
        )
      }
    } finally {
      setLoading(false)
    }
  }

  function openUpdateModal(ticket) {
    setSelectedTicket(ticket)
    setNewStatus(ticket.status)
    setResolutionNotes(ticket.resolution_notes || '')
  }

  async function updateTicket(event) {
    event.preventDefault()

    if (!selectedTicket) return

    if (newStatus === 'resolved' && !resolutionNotes.trim()) {
      toast.error('Please enter resolution notes before resolving.')
      return
    }

    setUpdatingId(selectedTicket.id)

    const payload = {
      status: newStatus,
      resolution_notes: resolutionNotes.trim() || null,
    }

    try {
      await api.patch(`/tickets/${selectedTicket.id}`, payload)

      toast.success(`Ticket #${selectedTicket.id} updated.`)
      setSelectedTicket(null)
      await loadDashboard()
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          'Unable to update ticket. Check assignment and permissions.',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  function logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const filteredTickets = tickets.filter((ticket) => {
    const matchesStatus =
      statusFilter === 'all' || ticket.status === statusFilter

    const text = (
      `${ticket.id} ${ticket.title} ${ticket.category} ${ticket.description}`
    ).toLowerCase()

    return matchesStatus && text.includes(search.toLowerCase())
  })

  const openCount = tickets.filter((t) => t.status === 'open').length
  const progressCount = tickets.filter(
    (t) => t.status === 'in_progress',
  ).length
  const resolvedCount = tickets.filter(
    (t) => t.status === 'resolved',
  ).length

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3">
        <RefreshCw className="animate-spin text-blue-700" />
        Loading agent dashboard...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-700 p-2 text-white">
              <Ticket size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">
                SupportDesk
              </h1>
              <p className="text-xs text-slate-500">Agent Workspace</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="font-semibold text-slate-800">
                {user?.name || 'Agent'}
              </p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">
              Welcome, {user?.name || 'Agent'}!
            </h2>
            <p className="mt-2 text-slate-500">
              Manage assigned support requests and resolve customer issues.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Refresh Tickets
          </button>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Assigned Tickets"
            value={tickets.length}
            icon={<Ticket size={23} />}
          />
          <StatCard
            title="Open"
            value={openCount}
            icon={<Clock size={23} />}
          />
          <StatCard
            title="In Progress"
            value={progressCount}
            icon={<ClipboardCheck size={23} />}
          />
          <StatCard
            title="Resolved"
            value={resolvedCount}
            icon={<CheckCircle size={23} />}
          />
        </div>

        <section className="rounded-xl bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h3 className="text-xl font-bold text-slate-800">
                My Assigned Tickets
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Only tickets assigned to your account are shown.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3">
                <Search size={17} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search tickets..."
                  className="min-w-0 py-2 outline-none"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                <option value="all">All Statuses</option>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status.replaceAll('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="py-12 text-center">
              <Ticket size={40} className="mx-auto mb-3 text-slate-300" />
              <h4 className="font-semibold text-slate-700">
                No assigned tickets found
              </h4>
              <p className="mt-1 text-sm text-slate-500">
                Ask your administrator to assign tickets to you.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-b bg-slate-50 text-sm text-slate-500">
                    <th className="px-4 py-3">Ticket</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTickets.map((ticket) => (
                    <tr
                      key={ticket.id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-800">
                          #{ticket.id} — {ticket.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {ticket.category}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span className="text-sm font-medium capitalize">
                          {ticket.priority}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                          {ticket.status.replaceAll('_', ' ')}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-500">
                        {ticket.created_at
                          ? new Date(ticket.created_at).toLocaleDateString()
                          : '—'}
                      </td>

                      <td className="px-4 py-4">
                        <button
                          onClick={() => openUpdateModal(ticket)}
                          className="flex items-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                          <Eye size={16} />
                          View / Update
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-blue-700">
                  Ticket #{selectedTicket.id}
                </p>
                <h3 className="mt-1 text-2xl font-bold text-slate-800">
                  {selectedTicket.title}
                </h3>
              </div>

              <button
                onClick={() => setSelectedTicket(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              <Info label="Category" value={selectedTicket.category} />
              <Info label="Priority" value={selectedTicket.priority} />
              <Info
                label="Current Status"
                value={selectedTicket.status.replaceAll('_', ' ')}
              />
            </div>

            <div className="mb-5">
              <h4 className="mb-2 font-semibold text-slate-700">
                Customer Description
              </h4>
              <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                {selectedTicket.description}
              </p>
            </div>

            <form onSubmit={updateTicket} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Update Status
                </label>
                <select
                  value={newStatus}
                  onChange={(event) => setNewStatus(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Resolution Notes
                </label>
                <textarea
                  value={resolutionNotes}
                  onChange={(event) => setResolutionNotes(event.target.value)}
                  rows={3}
                  placeholder="Describe the resolution or work completed..."
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Required when setting the status to resolved.
                </p>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="rounded-lg border border-slate-300 px-5 py-3 font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={updatingId === selectedTicket.id}
                  className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {updatingId === selectedTicket.id
                    ? 'Saving...'
                    : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-800">{value}</p>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-semibold capitalize text-slate-800">
        {value}
      </p>
    </div>
  )
}
