
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Ticket,
  Plus,
  RefreshCw,
  LogOut,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
} from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

const emptyForm = {
  title: '',
  description: '',
  category: 'technical',
  priority: 'medium',
}

export default function CustomerDashboard() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const token = localStorage.getItem('access_token')

    if (!token) {
      navigate('/')
      return
    }

    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    setLoading(true)

    try {
      const [userResponse, ticketsResponse] = await Promise.all([
        api.get('/auth/me'),
        api.get('/tickets/', {
          params: { page: 1, page_size: 100 },
        }),
      ])

      setUser(userResponse.data)
      setTickets(ticketsResponse.data)
      localStorage.setItem('user', JSON.stringify(userResponse.data))
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('user')
        toast.error('Session expired. Please sign in again.')
        navigate('/')
      } else {
        toast.error(
          error.response?.data?.detail || 'Unable to load dashboard.',
        )
      }
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  const handleCreateTicket = async (event) => {
    event.preventDefault()
    setSubmitting(true)

    try {
      await api.post('/tickets/', form)
      toast.success('Ticket created successfully!')
      setForm(emptyForm)
      setShowForm(false)
      await loadDashboard()
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Unable to create ticket.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    toast.success('Logged out successfully.')
    navigate('/')
  }

  const filteredTickets =
    filter === 'all'
      ? tickets
      : tickets.filter((ticket) => ticket.status === filter)

  const openCount = tickets.filter(
    (ticket) => ticket.status === 'open',
  ).length

  const inProgressCount = tickets.filter(
    (ticket) => ticket.status === 'in_progress',
  ).length

  const resolvedCount = tickets.filter(
    (ticket) => ticket.status === 'resolved',
  ).length

  const statusClass = (status) => {
    const classes = {
      open: 'bg-blue-100 text-blue-700',
      in_progress: 'bg-amber-100 text-amber-700',
      resolved: 'bg-emerald-100 text-emerald-700',
      closed: 'bg-slate-200 text-slate-700',
    }

    return classes[status] || 'bg-slate-100 text-slate-700'
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <RefreshCw className="animate-spin text-blue-700" size={32} />
        <span className="ml-3 text-slate-600">Loading dashboard...</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-700 p-2 text-white">
              <Ticket size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">
                SupportDesk
              </h1>
              <p className="text-xs text-slate-500">
                Customer Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="font-semibold text-slate-800">
                {user?.name || 'Customer'}
              </p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">
              Welcome, {user?.name || 'Customer'}!
            </h2>
            <p className="mt-2 text-slate-500">
              Create support requests and track their progress.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            <Plus size={20} />
            Create Ticket
          </button>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            title="Total Tickets"
            value={tickets.length}
            icon={<Ticket size={23} />}
            color="blue"
          />
          <SummaryCard
            title="Open Tickets"
            value={openCount}
            icon={<AlertCircle size={23} />}
            color="amber"
          />
          <SummaryCard
            title="In Progress"
            value={inProgressCount}
            icon={<Clock size={23} />}
            color="purple"
          />
          <SummaryCard
            title="Resolved"
            value={resolvedCount}
            icon={<CheckCircle size={23} />}
            color="emerald"
          />
        </div>

        {showForm && (
          <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">
                Create New Ticket
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Ticket Title
                </label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  minLength={3}
                  maxLength={200}
                  placeholder="Briefly describe your issue"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Explain your issue in detail"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Category
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
                  >
                    <option value="technical">Technical</option>
                    <option value="billing">Billing</option>
                    <option value="account">Account</option>
                    <option value="general">General</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {submitting ? 'Creating...' : 'Submit Ticket'}
              </button>
            </form>
          </div>
        )}

        <section className="rounded-xl bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-xl font-bold text-slate-800">
                My Tickets
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                View your submitted support requests.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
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

              <button
                onClick={loadDashboard}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="py-14 text-center">
              <Ticket
                size={42}
                className="mx-auto mb-3 text-slate-300"
              />
              <h4 className="font-semibold text-slate-700">
                No tickets found
              </h4>
              <p className="mt-1 text-sm text-slate-500">
                Create a ticket when you need support.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-sm text-slate-500">
                    <th className="px-4 py-3 font-medium">Ticket</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.map((ticket) => (
                    <tr
                      key={ticket.id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-800">
                          {ticket.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          ID: #{ticket.id}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-sm capitalize text-slate-600">
                        {ticket.category}
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm font-medium capitalize text-slate-700">
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(ticket.status)}`}
                        >
                          {ticket.status.replaceAll('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-500">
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
        </section>
      </main>
    </div>
  )
}

function SummaryCard({ title, value, icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    purple: 'bg-purple-50 text-purple-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-lg p-2 ${colors[color]}`}>{icon}</div>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-800">{value}</p>
    </div>
  )
}
