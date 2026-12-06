
import { useEffect, useState } from 'react'
import { BarChart3, RefreshCw, Ticket, Users, CheckCircle } from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

export default function AdminAnalytics() {
  const [overview, setOverview] = useState(null)
  const [workload, setWorkload] = useState(null)
  const [resolvedTickets, setResolvedTickets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [])

  async function loadAnalytics() {
    setLoading(true)

    try {
      const [overviewResponse, workloadResponse, resolvedResponse] =
        await Promise.all([
          api.get('/analytics/overview'),
          api.get('/analytics/agent-workload'),
          api.get('/analytics/tickets', {
            params: { status: 'resolved' },
          }),
        ])

      setOverview(overviewResponse.data)
      setWorkload(workloadResponse.data)
      setResolvedTickets(resolvedResponse.data)
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          'Unable to load analytics.',
      )
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 py-16 text-slate-500">
        <RefreshCw size={20} className="animate-spin" />
        Loading analytics...
      </div>
    )
  }

  const statusBreakdown = overview?.status_breakdown || {}
  const statuses = [
    { label: 'Open', key: 'open' },
    { label: 'In Progress', key: 'in_progress' },
    { label: 'Resolved', key: 'resolved' },
    { label: 'Closed', key: 'closed' },
  ]

  const maxStatusCount = Math.max(
    1,
    ...statuses.map((item) => statusBreakdown[item.key] || 0),
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review ticket statistics and agent workload.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SummaryCard
          title="Total Tickets"
          value={overview?.total_tickets ?? 0}
          icon={Ticket}
        />
        <SummaryCard
          title="Resolved Tickets"
          value={statusBreakdown.resolved ?? 0}
          icon={CheckCircle}
        />
        <SummaryCard
          title="Agents with Tickets"
          value={workload?.total_agents_with_tickets ?? 0}
          icon={Users}
        />
        <SummaryCard
          title="Resolved Records"
          value={resolvedTickets.length}
          icon={BarChart3}
        />
      </div>

      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <h2 className="font-bold text-slate-800">
          Ticket Status Breakdown
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Number of tickets in each status.
        </p>

        <div className="mt-6 space-y-5">
          {statuses.map(({ label, key }) => {
            const count = statusBreakdown[key] ?? 0
            const width = `${(count / maxStatusCount) * 100}%`

            return (
              <div key={key}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {label}
                  </span>
                  <span className="text-slate-500">{count}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{ width }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="border-b p-5">
          <h2 className="font-bold text-slate-800">Agent Workload</h2>
          <p className="mt-1 text-sm text-slate-500">
            Ticket assignments and status counts for each agent.
          </p>
        </div>

        {workload?.agent_workload?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="bg-slate-50 text-sm text-slate-500">
                  <th className="px-5 py-3">Agent</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Open</th>
                  <th className="px-5 py-3">In Progress</th>
                  <th className="px-5 py-3">Resolved</th>
                </tr>
              </thead>
              <tbody>
                {workload.agent_workload.map((agent) => (
                  <tr key={agent.agent_id} className="border-t">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      Agent #{agent.agent_id}
                    </td>
                    <td className="px-5 py-4">{agent.total_assigned}</td>
                    <td className="px-5 py-4">{agent.open}</td>
                    <td className="px-5 py-4">{agent.in_progress}</td>
                    <td className="px-5 py-4">{agent.resolved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-sm text-slate-500">
            No agent workload data available.
          </p>
        )}
      </section>
    </div>
  )
}

function SummaryCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-800">{value}</p>
    </div>
  )
}
