import { useEffect, useState } from 'react'
import { FileText, User } from 'lucide-react'
import api from '../services/api'

function RecruiterApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      const response = await api.get('/applications/')
      const data = response.data

      setApplications(
        Array.isArray(data) ? data : data.applications || []
      )
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load applications'
      )
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (applicationId, status) => {
    setUpdatingId(applicationId)
    setError('')
    setMessage('')

    try {
      await api.patch(`/applications/${applicationId}/status`, {
        status,
      })

      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? { ...application, status }
            : application
        )
      )

      setMessage(`Application ${applicationId} updated to ${status}`)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to update application status'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return <p className="text-slate-600">Loading applications...</p>
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-800">
        Applications
      </h1>

      <p className="mb-6 text-slate-500">
        Review and update candidate applications.
      </p>

      {message && (
        <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
          {message}
        </p>
      )}

      {error && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
          {error}
        </p>
      )}

      {applications.length === 0 && (
        <p className="rounded-xl bg-white p-8 text-center text-slate-600 shadow-sm">
          No applications received yet.
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {applications.map((application) => (
          <div
            key={application.id}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-800">
              <User size={18} className="mr-2 inline" />
              {application.candidate_name ||
                `Candidate ID: ${application.candidate_id}`}
            </h2>

            <p className="mt-3 text-sm text-slate-600">
              Job ID: {application.job_id}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Application ID: {application.id}
            </p>

            <div className="mt-4">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                {application.status || 'Applied'}
              </span>
            </div>

            <label className="mb-2 mt-5 block text-sm font-medium text-slate-700">
              Update Status
            </label>

            <select
              value={application.status}
              disabled={updatingId === application.id}
              onChange={(e) =>
                updateStatus(application.id, e.target.value)
              }
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
            >
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Rejected">Rejected</option>
              <option value="Hired">Hired</option>
            </select>

            {updatingId === application.id && (
              <p className="mt-2 text-sm text-blue-600">
                Updating status...
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default RecruiterApplications