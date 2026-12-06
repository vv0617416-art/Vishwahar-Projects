
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

function BookAppointment() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    reason: ''
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const today = new Date().toLocaleDateString('en-CA')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await api.post('/appointmentservice/appointments/', {
        doctor_id: Number(formData.doctor_id),
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time,
        reason: formData.reason
      })

      alert('Appointment booked successfully!')
      navigate('/patient')
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to book appointment'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold text-slate-800">
        Book Appointment
      </h1>

      <p className="mt-2 text-slate-600">
        Fill in the details to book your appointment.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-xl bg-white p-6 shadow"
      >
        <div>
          <label className="mb-2 block font-medium">
            Doctor ID
          </label>
          <input
            type="number"
            name="doctor_id"
            min="1"
            required
            value={formData.doctor_id}
            onChange={handleChange}
            placeholder="Enter Doctor ID"
            className="w-full rounded-lg border p-3"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Appointment Date
          </label>
          <input
            type="date"
            name="appointment_date"
            min={today}
            required
            value={formData.appointment_date}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Appointment Time
          </label>
          <input
            type="time"
            name="appointment_time"
            required
            value={formData.appointment_time}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Reason
          </label>
          <textarea
            name="reason"
            required
            minLength="5"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Enter your health issue"
            rows="4"
            className="w-full rounded-lg border p-3"
          />
        </div>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>
    </div>
  )
}

export default BookAppointment
