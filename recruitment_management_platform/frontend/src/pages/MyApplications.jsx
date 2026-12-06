import { useEffect, useState } from 'react'
import { FileText, BriefcaseBusiness } from 'lucide-react'
import api from '../services/api'

function MyApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get('/applications/my')

        const data = response.data

        setApplications(
          Array.isArray(data) ? data : data.applications || []
        )
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load your applications'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])

  if (loading) {
    return <p className="text-slate-600">Loading applications...</p>
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-800">
        My Applications
      </h1>

      <p className="mb-6 text-slate-500">
        Track the status of your job applications.
      </p>

      {error && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
          {error}
        </p>
      )}

      {!error && applications.length === 0 && (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <FileText
            size={40}
            className="mx-auto mb-3 text-slate-400"
          />
          <p className="text-slate-600">
            You have not applied for any jobs yet.
          </p>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {applications.map((application) => (
          <div
            key={application.id}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-800">
              <BriefcaseBusiness
                size={18}
                className="mr-2 inline"
              />
              {application.job_title ||
                `Job ID: ${application.job_id}`}
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Application ID: {application.id}
            </p>

            <div className="mt-4">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                {application.status || 'Applied'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MyApplications