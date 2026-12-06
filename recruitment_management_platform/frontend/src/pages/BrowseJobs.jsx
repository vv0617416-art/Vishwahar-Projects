import { useEffect, useState } from 'react'
import {
  MapPin,
  BriefcaseBusiness,
  Send,
} from 'lucide-react'
import api from '../services/api'

function BrowseJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [applyingJob, setApplyingJob] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get('/jobs/')
        const data = response.data

        setJobs(Array.isArray(data) ? data : data.jobs || [])
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Unable to load jobs'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [])

  const handleApply = async (jobId) => {
    setApplyingJob(jobId)
    setMessage('')
    setError('')

    try {
      await api.post('/applications/', {
        job_id: jobId,
      })

      setMessage(`Successfully applied for Job ID ${jobId}`)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to apply for this job'
      )
    } finally {
      setApplyingJob(null)
    }
  }

  if (loading) {
    return <p className="text-slate-600">Loading jobs...</p>
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-800">
        Browse Jobs
      </h1>

      <p className="mb-6 text-slate-500">
        Find available job opportunities.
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

      {!error && jobs.length === 0 && (
        <p className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">
          No jobs available.
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-800">
              {job.title}
            </h2>

            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
              <BriefcaseBusiness size={16} />
              {job.department || job.company || 'Not specified'}
            </p>

            <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={16} />
              {job.location || 'Not specified'}
            </p>

            <p className="mt-3 text-sm text-slate-600">
              Experience: {job.experience_level || job.experience || 'Not specified'}
            </p>

            <div className="mt-4">
              <p className="mb-2 text-sm font-medium text-slate-700">
                Required Skills
              </p>

              <div className="flex flex-wrap gap-2">
                {(job.skills || []).map((skill, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleApply(job.id)}
              disabled={applyingJob !== null}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={16} />
              {applyingJob === job.id ? 'Applying...' : 'Apply Now'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default BrowseJobs