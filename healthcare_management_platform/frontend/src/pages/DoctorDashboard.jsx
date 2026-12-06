
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const navigate = useNavigate()

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(
        '/appointmentservice/appointments/doctor'
      )

      setAppointments(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Failed to load appointments'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const updateStatus = async (appointmentId, status) => {
    let doctorNotes = ''

    if (status === 'Confirmed') {
      doctorNotes =
        'Appointment confirmed. Please arrive 10 minutes early.'
    } else if (status === 'Rejected') {
      doctorNotes =
        'Appointment rejected due to unavailability.'
    } else if (status === 'Completed') {
      doctorNotes =
        'Consultation completed successfully.'
    }

    try {
      setUpdatingId(appointmentId)
      setError('')

      await api.patch(
        `/appointmentservice/appointments/${appointmentId}/status`,
        {
          status,
          doctor_notes: doctorNotes,
        }
      )

      await fetchAppointments()
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Failed to update appointment'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const openMedicalRecord = (appointment) => {
    navigate(
      `/doctor/medical-records?patient_id=${appointment.patient_id}&appointment_id=${appointment.id}`
    )
  }

  const pendingCount = appointments.filter(
    (item) => item.status?.toLowerCase() === 'pending'
  ).length

  const confirmedCount = appointments.filter(
    (item) => item.status?.toLowerCase() === 'confirmed'
  ).length

  const completedCount = appointments.filter(
    (item) => item.status?.toLowerCase() === 'completed'
  ).length

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Doctor Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage your patient appointments.
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Appointments</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {appointments.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Pending Appointments</p>
          <h2 className="mt-2 text-3xl font-bold text-amber-600">
            {pendingCount}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Confirmed Appointments</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {confirmedCount}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Completed Appointments</p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {completedCount}
          </h2>
        </div>

      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="border-b p-5">
          <h2 className="text-lg font-semibold text-slate-800">
            My Appointments
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Appointments assigned to you.
          </p>
        </div>

        {loading ? (
          <p className="p-6 text-center text-slate-500">
            Loading appointments...
          </p>
        ) : error && appointments.length === 0 ? (
          <p className="p-6 text-center text-red-600">{error}</p>
        ) : appointments.length === 0 ? (
          <p className="p-6 text-center text-slate-500">
            No appointments found.
          </p>
        ) : (
          <>
            {error && (
              <p className="px-5 pt-4 text-sm text-red-600">{error}</p>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-4">ID</th>
                    <th className="px-5 py-4">Patient ID</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Time</th>
                    <th className="px-5 py-4">Reason</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {appointments.map((appointment) => (
                    <tr key={appointment.id} className="hover:bg-slate-50">

                      <td className="px-5 py-4">
                        {appointment.id}
                      </td>

                      <td className="px-5 py-4">
                        {appointment.patient_id}
                      </td>

                      <td className="px-5 py-4">
                        {appointment.appointment_date}
                      </td>

                      <td className="px-5 py-4">
                        {appointment.appointment_time}
                      </td>

                      <td className="px-5 py-4">
                        {appointment.reason}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                          appointment.status === 'Completed'
                            ? 'bg-blue-100 text-blue-700'
                            : appointment.status === 'Confirmed'
                            ? 'bg-green-100 text-green-700'
                            : appointment.status === 'Pending'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {appointment.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">

                        {appointment.status === 'Pending' ? (
                          <div className="flex gap-2">

                            <button
                              onClick={() =>
                                updateStatus(appointment.id, 'Confirmed')
                              }
                              disabled={updatingId === appointment.id}
                              className="rounded-md bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              {updatingId === appointment.id
                                ? 'Updating...'
                                : 'Confirm'}
                            </button>

                            <button
                              onClick={() =>
                                updateStatus(appointment.id, 'Rejected')
                              }
                              disabled={updatingId === appointment.id}
                              className="rounded-md bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              Reject
                            </button>

                          </div>
                        ) : appointment.status === 'Confirmed' ? (
                          <div className="flex flex-wrap gap-2">

                            <button
                              onClick={() =>
                                updateStatus(appointment.id, 'Completed')
                              }
                              disabled={updatingId === appointment.id}
                              className="rounded-md bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              {updatingId === appointment.id
                                ? 'Updating...'
                                : 'Mark Completed'}
                            </button>

                            <button
                              onClick={() =>
                                openMedicalRecord(appointment)
                              }
                              className="rounded-md bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                            >
                              Create Record
                            </button>

                          </div>
                        ) : appointment.status === 'Completed' ? (
                          <button
                            onClick={() =>
                              openMedicalRecord(appointment)
                            }
                            className="rounded-md bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                          >
                            Create Record
                          </button>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}

                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </>
        )}

      </div>
    </div>
  )
}

export default DoctorDashboard
