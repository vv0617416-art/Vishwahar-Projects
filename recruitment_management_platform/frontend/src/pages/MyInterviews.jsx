import { useEffect, useState } from 'react'
import { CalendarDays, Video } from 'lucide-react'
import api from '../services/api'

function MyInterviews() {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await api.get('/interviews/my')

        const data = response.data

        setInterviews(
          Array.isArray(data) ? data : data.interviews || []
        )
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load interviews'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchInterviews()
  }, [])

  if (loading) {
    return <p className="text-slate-600">Loading interviews...</p>
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-800">
        My Interviews
      </h1>

      <p className="mb-6 text-slate-500">
        View your scheduled interview details.
      </p>

      {error && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
          {error}
        </p>
      )}

      {!error && interviews.length === 0 && (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <CalendarDays
            size={40}
            className="mx-auto mb-3 text-slate-400"
          />
          <p className="text-slate-600">
            No interviews scheduled yet.
          </p>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {interviews.map((interview) => (
          <div
            key={interview.id}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-800">
              Interview #{interview.id}
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Application ID: {interview.application_id}
            </p>

            <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
              <CalendarDays size={17} />
              {interview.scheduled_at
                ? new Date(interview.scheduled_at).toLocaleString()
                : interview.interview_date || 'Date not available'}
            </p>

            <p className="mt-4">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                {interview.status}
              </span>
            </p>

            {interview.meeting_link && (
              <a
                href={interview.meeting_link}
                target="_blank"
                rel="noreferrer"
                className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
              >
                <Video size={17} />
                Join Interview
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default MyInterviews