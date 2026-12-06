
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

function PatientDashboard() {
  const navigate = useNavigate()

  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/appointmentservice/appointments/my')
      setAppointments(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load appointments. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const getCount = (status) => {
    return appointments.filter(
      (appointment) =>
        appointment.status?.toLowerCase() === status.toLowerCase()
    ).length
  }

  const stats = [
    {
      title: 'Total Appointments',
      count: appointments.length,
      color: 'bg-blue-600',
      icon: '📅'
    },
    {
      title: 'Pending Appointments',
      count: getCount('Pending'),
      color: 'bg-yellow-500',
      icon: '⏳'
    },
    {
      title: 'Confirmed Appointments',
      count: getCount('Confirmed'),
      color: 'bg-green-600',
      icon: '✓'
    },
    {
      title: 'Completed Appointments',
      count: getCount('Completed'),
      color: 'bg-purple-600',
      icon: '✔'
    }
  ]

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'confirmed':
        return 'bg-green-100 text-green-700'
      case 'completed':
        return 'bg-purple-100 text-purple-700'
      case 'cancelled':
        return 'bg-red-100 text-red-700'
      case 'rejected':
        return 'bg-gray-100 text-gray-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const recentAppointments = [...appointments]
    .sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time || '00:00:00'}`)
      const dateB = new Date(`${b.date}T${b.time || '00:00:00'}`)
      return dateB - dateA
    })
    .slice(0, 5)

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Patient Dashboard
        </h1>

        <p className="mt-2 text-slate-600">
          Welcome to your Patient Portal. Manage your appointments
          and medical records in one place.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
          <button
            onClick={fetchAppointments}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow">
          Loading dashboard...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold text-slate-800">
                    {stat.count}
                  </h2>
                </div>

                <div className={`${stat.color} flex h-12 w-12 items-center justify-center rounded-xl text-2xl text-white`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-xl font-bold text-slate-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

          <div className="rounded-xl bg-white p-6 shadow">
            <div className="text-3xl">📅</div>

            <h3 className="mt-3 text-lg font-semibold text-slate-800">
              Book Appointment
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              Schedule an appointment with an available doctor.
            </p>

            <button
              onClick={() => navigate('/patient/book-appointment')}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Book Now
            </button>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <div className="text-3xl">📋</div>

            <h3 className="mt-3 text-lg font-semibold text-slate-800">
              My Appointments
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              View your appointment details and current status.
            </p>

            <button
              onClick={() => navigate('/patient/my-appointments')}
              className="mt-5 rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700"
            >
              View Appointments
            </button>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <div className="text-3xl">🩺</div>

            <h3 className="mt-3 text-lg font-semibold text-slate-800">
              Medical Records
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              View your diagnosis and prescription details.
            </p>

            <button
              onClick={() => navigate('/patient/medical-records')}
              className="mt-5 rounded-lg bg-purple-600 px-5 py-2 text-white hover:bg-purple-700"
            >
              View Records
            </button>
          </div>

        </div>
      </div>

      {/* Recent Appointments */}
      <div className="rounded-xl bg-white p-6 shadow">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Recent Appointments
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your latest appointment details.
            </p>
          </div>

          <button
            onClick={fetchAppointments}
            disabled={loading}
            className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-6 text-center text-slate-500">
            Loading appointments...
          </p>
        ) : recentAppointments.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-slate-500">
              No appointments found.
            </p>

            <button
              onClick={() => navigate('/patient/book-appointment')}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Book Your First Appointment
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b bg-slate-50 text-sm text-slate-600">
                  <th className="p-4">ID</th>
                  <th className="p-4">Doctor ID</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Time</th>
                  <th className="p-4">Reason</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentAppointments.map((appointment) => (
                  <tr
                    key={appointment.id}
                    className="border-b last:border-0 hover:bg-slate-50"
                  >
                    <td className="p-4 font-semibold text-slate-800">
                      {appointment.id}
                    </td>

                    <td className="p-4 text-slate-600">
                      {appointment.doctor_id}
                    </td>

                    <td className="p-4 text-slate-600">
                      {appointment.date}
                    </td>

                    <td className="p-4 text-slate-600">
                      {appointment.time}
                    </td>

                    <td className="p-4 text-slate-600">
                      {appointment.reason}
                    </td>

                    <td className="p-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-5 text-right">
          <button
            onClick={() => navigate('/patient/my-appointments')}
            className="font-semibold text-blue-600 hover:text-blue-800"
          >
            View All Appointments →
          </button>
        </div>

      </div>

    </div>
  )
}

export default PatientDashboard
