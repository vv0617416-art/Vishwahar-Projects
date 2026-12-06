
import { useEffect, useState } from 'react'
import { RefreshCw, Users, Search } from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

export default function AdminAgents() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadAgents()
  }, [])

  async function loadAgents() {
    setLoading(true)

    try {
      const response = await api.get('/auth/agents')
      setAgents(response.data)
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Unable to load agents.',
      )
    } finally {
      setLoading(false)
    }
  }

  const filteredAgents = agents.filter((agent) =>
    `${agent.id} ${agent.name} ${agent.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Support Agents
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View registered agents available for ticket assignment.
          </p>
        </div>

        <button
          onClick={loadAgents}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Users size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Agents</p>
              <p className="text-2xl font-bold text-slate-800">
                {agents.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Filtered Results</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {filteredAgents.length}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="border-b p-4">
          <div className="flex items-center gap-2 rounded-lg border px-3">
            <Search size={17} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search agents by name, email, or ID"
              className="w-full py-2.5 outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading agents...
          </div>
        ) : filteredAgents.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            No agents found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] text-left">
              <thead>
                <tr className="bg-slate-50 text-sm text-slate-500">
                  <th className="px-5 py-4">Agent ID</th>
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Email</th>
                </tr>
              </thead>

              <tbody>
                {filteredAgents.map((agent) => (
                  <tr
                    key={agent.id}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-medium text-slate-700">
                      #{agent.id}
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {agent.name}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {agent.email}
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
