import { useEffect, useState } from 'react'
import { Users, BriefcaseBusiness, RefreshCw } from 'lucide-react'
import api from '../services/api'

function AdminDashboard() {
  const [totalUsers, setTotalUsers] = useState(0)
  const [totalJobs, setTotalJobs] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboardData = async () => {
    setLoading(true)
    setError('')

    try {
      const [usersResponse, jobsResponse] = await Promise.all([
        api.get('/auth/users'),
        api.get('/jobs/'),
      ])

      setTotalUsers(usersResponse.data.length)
      setTotalJobs(jobsResponse.data.length)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load dashboard data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome to RecruitPro management.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-slate-500">Loading dashboard...</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Users</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {totalUsers}
                </h2>
              </div>

              <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                <Users size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Jobs</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                  {totalJobs}
                </h2>
              </div>

              <div className="rounded-lg bg-green-100 p-3 text-green-600">
                <BriefcaseBusiness size={24} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard