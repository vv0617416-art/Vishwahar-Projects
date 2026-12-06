import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  MapPin,
  Send,
  RefreshCw,
} from 'lucide-react'

import api from '../services/api'

function MyJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [publishingId, setPublishingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchMyJobs = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/jobs/manage')
      const data = response.data

      setJobs(Array.isArray(data) ? data : data.jobs || [])
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load your jobs'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMyJobs()
  }, [])

  const publishJob = async (jobId) => {
    setPublishingId(jobId)
    setError('')
    setSuccess('')

    try {
      await api.patch(`/jobs/${jobId}/status`, {
        status: 'Published',
      })

      setSuccess(`Job #${jobId} published successfully.`)
      await fetchMyJobs()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to publish job.'
      )
    } finally {
      setPublishingId(null)
    }
  }

  if (loading) {
    return <p className="text-slate-600">Loading your jobs...</p>
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            My Jobs
          </h1>

          <p className="mt-1 text-slate-500">
            View and manage the jobs you have created.
          </p>
        </div>

        <button
          onClick={fetchMyJobs}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
          {error}
        </p>
      )}

      {success && (
        <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
          {success}
        </p>
      )}

      {!error && jobs.length === 0 && (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <BriefcaseBusiness
            size={40}
            className="mx-auto mb-3 text-slate-400"
          />

          <p className="text-slate-600">
            You have not created any jobs yet.
          </p>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-800">
                {job.title}
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  job.status === 'Published'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-yellow-50 text-yellow-700'
                }`}
              >
                {job.status}
              </span>
            </div>

            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
              <BriefcaseBusiness size={16} />
              {job.department || 'Not specified'}
            </p>

            <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={16} />
              {job.location || 'Not specified'}
            </p>

            <p className="mt-3 text-sm text-slate-600">
              Experience: {job.experience_level || 'Not specified'}
            </p>

            <div className="mt-4">
              <p className="mb-2 text-sm font-medium text-slate-700">
                Required Skills
              </p>

              <div className="flex flex-wrap gap-2">
                {(job.required_skills || []).map((skill, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Job ID: {job.id}
            </p>

            {job.status === 'Draft' && (
              <button
                onClick={() => publishJob(job.id)}
                disabled={publishingId !== null}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Send size={16} />
                {publishingId === job.id
                  ? 'Publishing...'
                  : 'Publish Job'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default MyJobs