
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import {
  Ticket,
  Clock,
  RefreshCw,
  CheckCircle,
  Users,
  AlertCircle,
} from 'lucide-react'
import api from '../services/api'

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [agents, setAgents] = useState([])
  const [workload, setWorkload] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    setLoading(true)

    try {
      const [overviewResponse, agentsResponse, workloadResponse] =
        await Promise.all([
          api.get('/analytics/overview'),
          api.get('/auth/agents'),
          api.get('/analytics/agent-workload'),
        ])

      setAnalytics(overviewResponse.data)
      setAgents(agentsResponse.data)
      setWorkload(workloadResponse.data)
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          'Unable to load admin dashboard.',
      )
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 py-16 text-slate-600">
        <RefreshCw className="animate-spin text-blue-700" />
        Loading dashboard...
      </div>
    )
  }

  const status = analytics?.status_breakdown || {}

  const cards = [
    {
      title: 'Total Tickets',
      value: analytics?.total_tickets ?? 0,
      icon: Ticket,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'Open Tickets',
      value: status.open ?? 0,
      icon: Clock,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      title: 'In Progress',
      value: status.in_progress ?? 0,
      icon: RefreshCw,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      title: 'Resolved',
      value: status.resolved ?? 0,
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-700',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor support tickets and agent activity.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, color }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{title}</p>
              <div className={`rounded-xl p-3 ${color}`}>
                <Icon size={22} />
              </div>
            </div>
            <p className="mt-5 text-3xl font-bold text-slate-800">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Users size={23} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">
                Agent Overview
              </h2>
              <p className="text-sm text-slate-500">
                Registered support agents
              </p>
            </div>
          </div>

          <p className="mt-5 text-3xl font-bold text-slate-800">
            {agents.length}
          </p>
          <p className="text-sm text-slate-500">Total agents</p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <AlertCircle size={23} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">
                Agent Workload
              </h2>
              <p className="text-sm text-slate-500">
                Current ticket assignments
              </p>
            </div>
          </div>

          <p className="mt-5 text-3xl font-bold text-slate-800">
            {workload?.total_agents_with_tickets ?? 0}
          </p>
          <p className="text-sm text-slate-500">
            Agents with assigned tickets
          </p>
        </section>
      </div>
    </div>
  )
}
