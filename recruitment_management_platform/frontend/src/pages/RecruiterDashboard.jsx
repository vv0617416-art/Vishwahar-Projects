import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  RefreshCw,
} from 'lucide-react'

import api from '../services/api'

function RecruiterDashboard() {
  const [totalJobs, setTotalJobs] = useState(0)
  const [totalApplications, setTotalApplications] = useState(0)
  const [totalInterviews, setTotalInterviews] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboardData = async () => {
    setLoading(true)
    setError('')

    try {
      const [jobsResponse, applicationsResponse, interviewsResponse] =
        await Promise.all([
          api.get('/jobs/manage'),
          api.get('/applications/'),
          api.get('/interviews/'),
        ])

      setTotalJobs(jobsResponse.data.length)
      setTotalApplications(applicationsResponse.data.length)
      setTotalInterviews(interviewsResponse.data.length)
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

  const cards = [
    {
      title: 'Total Jobs',
      count: totalJobs,
      icon: BriefcaseBusiness,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Total Applications',
      count: totalApplications,
      icon: FileText,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Total Interviews',
      count: totalInterviews,
      icon: CalendarDays,
      color: 'bg-green-100 text-green-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Recruiter Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your recruitment activities.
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
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      {card.title}
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-slate-800">
                      {card.count}
                    </h2>
                  </div>

                  <div className={`rounded-lg p-3 ${card.color}`}>
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default RecruiterDashboard