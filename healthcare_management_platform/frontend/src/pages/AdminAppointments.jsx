
import { useEffect, useState } from 'react'
import { CalendarDays, RefreshCw } from 'lucide-react'
import api from '../api/axios'

function AdminAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(
        '/appointmentservice/appointments/'
      )

      setAppointments(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load appointments.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const getStatusStyle = (status) => {
    const styles = {
      Pending: 'bg-yellow-100 text-yellow-700',
      Confirmed: 'bg-green-100 text-green-700',
      Rejected: 'bg-red-100 text-red-700',
      Cancelled: 'bg-gray-100 text-gray-700',
      Completed: 'bg-blue-100 text-blue-700',
    }

    return styles[status] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            All Appointments
          </h1>

          <p className="mt-2 text-slate-500">
            View and monitor all patient appointments.
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border bg-white shadow-sm">

        <div className="flex items-center gap-3 border-b p-5">
          <CalendarDays className="text-blue-600" size={25} />

          <div>
            <h2 className="font-bold text-slate-800">
              Appointment List
            </h2>

            <p className="text-sm text-slate-500">
              Total appointments: {appointments.length}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500">
            Loading appointments...
          </p>
        ) : appointments.length === 0 ? (
          <p className="p-6 text-slate-500">
            No appointments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Patient ID</th>
                  <th className="p-4">Doctor ID</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Time</th>
                  <th className="p-4">Reason</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => (
                  <tr
                    key={appointment.id}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="p-4 font-medium">
                      {appointment.id}
                    </td>

                    <td className="p-4">
                      {appointment.patient_id}
                    </td>

                    <td className="p-4">
                      {appointment.doctor_id}
                    </td>

                    <td className="p-4">
                      {appointment.appointment_date}
                    </td>

                    <td className="p-4">
                      {appointment.appointment_time}
                    </td>

                    <td className="max-w-48 p-4">
                      {appointment.reason}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(appointment.status)}`}
                      >
                        {appointment.status}
                      </span>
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

export default AdminAppointments
