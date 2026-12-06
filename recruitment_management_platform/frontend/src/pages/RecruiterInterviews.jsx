
import { useEffect, useState } from 'react'
import {
  CalendarDays,
  Video,
  PlusCircle,
} from 'lucide-react'

import api from '../services/api'

function RecruiterInterviews() {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [applicationId, setApplicationId] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [meetingLink, setMeetingLink] = useState('')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchInterviews = async () => {
    try {
      const response = await api.get('/interviews/')
      setInterviews(
        Array.isArray(response.data)
          ? response.data
          : response.data.interviews || []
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

  useEffect(() => {
    fetchInterviews()
  }, [])

  const handleSchedule = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!applicationId || !scheduledAt) {
      setError('Application ID and interview date/time are required.')
      return
    }

    if (new Date(scheduledAt) <= new Date()) {
      setError('Please select a future interview date and time.')
      return
    }

    try {
      setSubmitting(true)

      const payload = {
        application_id: Number(applicationId),
        scheduled_at: scheduledAt,
        meeting_link: meetingLink.trim() || null,
      }

      const response = await api.post('/interviews/', payload)

      setSuccess(
        `Interview #${response.data.id} scheduled successfully!`
      )

      setApplicationId('')
      setScheduledAt('')
      setMeetingLink('')

      await fetchInterviews()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to schedule interview'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-800">
        Interviews
      </h1>

      <p className="mb-6 text-slate-500">
        Schedule and manage interviews with candidates.
      </p>

      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <PlusCircle className="text-blue-600" size={24} />
          <h2 className="text-lg font-semibold text-slate-800">
            Schedule Interview
          </h2>
        </div>

        <form onSubmit={handleSchedule} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Application ID
            </label>

            <input
              type="number"
              min="1"
              value={applicationId}
              onChange={(e) => setApplicationId(e.target.value)}
              placeholder="Enter application ID"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Interview Date & Time
            </label>

            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Meeting Link
            </label>

            <input
              type="url"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              placeholder="https://meet.google.com/..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
          >
            {submitting ? 'Scheduling...' : 'Schedule Interview'}
          </button>
        </form>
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

      <h2 className="mb-4 text-xl font-bold text-slate-800">
        Scheduled Interviews
      </h2>

      {loading ? (
        <p className="text-slate-600">Loading interviews...</p>
      ) : interviews.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <CalendarDays
            size={40}
            className="mx-auto mb-3 text-slate-400"
          />
          <p className="text-slate-600">
            No interviews scheduled yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {interviews.map((interview) => (
            <div
              key={interview.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-slate-800">
                Interview #{interview.id}
              </h3>

              <p className="mt-3 text-sm text-slate-600">
                Application ID: {interview.application_id}
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Candidate ID: {interview.candidate_id}
              </p>

              <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays size={17} />
                {new Date(interview.scheduled_at).toLocaleString()}
              </p>

              <div className="mt-4">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                  {interview.status}
                </span>
              </div>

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
      )}
    </div>
  )
}

export default RecruiterInterviews
