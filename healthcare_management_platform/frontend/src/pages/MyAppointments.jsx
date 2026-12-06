
import { useEffect, useState } from 'react'
import api from '../api/axios'

function MyAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(
        '/appointmentservice/appointments/my'
      )

      setAppointments(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load appointments'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            My Appointments
          </h1>
          <p className="mt-2 text-slate-600">
            View your booked appointments and their status.
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      {loading && (
        <p className="mt-6 text-slate-600">Loading appointments...</p>
      )}

      {error && (
        <p className="mt-6 text-red-600">{error}</p>
      )}

      {!loading && !error && (
        <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Doctor ID</th>
                <th className="p-4">Date</th>
                <th className="p-4">Time</th>
                <th className="p-4">Reason</th>
                <th className="p-4">Status</th>
                <th className="p-4">Doctor Notes</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.id} className="border-t">
                  <td className="p-4">{appointment.id}</td>
                  <td className="p-4">{appointment.doctor_id}</td>
                  <td className="p-4">{appointment.appointment_date}</td>
                  <td className="p-4">{appointment.appointment_time}</td>
                  <td className="p-4">{appointment.reason}</td>
                  <td className="p-4 font-semibold">
                    {appointment.status}
                  </td>
                  <td className="p-4">
                    {appointment.doctor_notes || '-'}
                  </td>
                </tr>
              ))}

              {appointments.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-6 text-center text-slate-500">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default MyAppointments
