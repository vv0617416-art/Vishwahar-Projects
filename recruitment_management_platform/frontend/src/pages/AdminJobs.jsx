import { useEffect, useState } from 'react'
import { BriefcaseBusiness, RefreshCw } from 'lucide-react'
import api from '../services/api'

function AdminJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchJobs = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/jobs/')
      setJobs(response.data)
    } catch (error) {
      setError(
        error.response?.data?.detail || 'Failed to load jobs.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Job Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View all jobs in the recruitment platform.
          </p>
        </div>

        <button
          onClick={fetchJobs}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">Total Jobs</p>
          <BriefcaseBusiness className="text-blue-600" />
        </div>

        <h2 className="mt-3 text-3xl font-bold text-slate-800">
          {jobs.length}
        </h2>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b p-5">
          <h2 className="font-semibold text-slate-800">
            All Jobs
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500">Loading jobs...</p>
        ) : error ? (
          <p className="p-6 text-red-600">{error}</p>
        ) : jobs.length === 0 ? (
          <p className="p-6 text-slate-500">No jobs found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4">ID</th>
                  <th className="px-5 py-4">Job Title</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Experience</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">{job.id}</td>

                    <td className="px-5 py-4 font-medium text-slate-800">
                      {job.title || job.job_title || 'N/A'}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {job.location || 'N/A'}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {job.experience_level || job.experience || 'N/A'}
                    </td>

                    <td className="px-5 py-4">
                      {job.status || 'N/A'}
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

export default AdminJobs