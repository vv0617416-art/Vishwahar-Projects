
import { useEffect, useState } from 'react'
import { Plus, RefreshCw, Users } from 'lucide-react'
import api from '../api/axios'

function AdminDoctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const initialForm = {
    full_name: '',
    email: '',
    phone: '',
    password: '',
    specialization: '',
    qualification: '',
    experience_years: 0,
    consultation_fee: 0,
    about: '',
  }

  const [formData, setFormData] = useState(initialForm)

  const fetchDoctors = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/doctorservice/doctors/')
      setDoctors(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load doctors.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDoctors()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (formData.password.length < 1) {
      setError('Please enter a password.')
      return
    }

    setSubmitting(true)

    try {
      // Step 1: Create Doctor Account
      const accountResponse = await api.post(
        '/authservice/auth/doctors',
        {
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone || null,
          password: formData.password,
        }
      )

      const userId = accountResponse.data.id

      // Step 2: Create Doctor Profile
      await api.post('/doctorservice/doctors/', {
        user_id: userId,
        full_name: formData.full_name,
        specialization: formData.specialization,
        qualification: formData.qualification,
        experience_years: Number(formData.experience_years),
        consultation_fee: Number(formData.consultation_fee),
        about: formData.about || null,
      })

      setSuccess('Doctor account and profile created successfully.')

      setFormData(initialForm)
      setShowForm(false)

      await fetchDoctors()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to create doctor. Please check the details.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Manage Doctors
          </h1>

          <p className="mt-2 text-slate-500">
            Create and view doctor profiles.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchDoctors}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={18} />
            Refresh
          </button>

          <button
            onClick={() => {
              setShowForm(!showForm)
              setError('')
              setSuccess('')
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Doctor
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-4 text-green-700">
          {success}
        </div>
      )}

      {showForm && (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-slate-800">
            Create Doctor
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {[
                ['full_name', 'Full Name', 'text'],
                ['email', 'Email Address', 'email'],
                ['phone', 'Phone Number', 'text'],
                ['password', 'Password', 'password'],
                ['specialization', 'Specialization', 'text'],
                ['qualification', 'Qualification', 'text'],
                ['experience_years', 'Experience (Years)', 'number'],
                ['consultation_fee', 'Consultation Fee', 'number'],
              ].map(([name, label, type]) => (
                <div key={name}>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    {label}
                  </label>

                  <input
                    type={type}
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    placeholder={`Enter ${label.toLowerCase()}`}
                    required={name !== 'phone'}
                    min={type === 'number' ? 0 : undefined}
                    minLength={type === 'password' ? 1 : undefined}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              ))}

            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                About Doctor
              </label>

              <textarea
                name="about"
                value={formData.about}
                onChange={handleChange}
                rows="3"
                placeholder="Enter doctor information"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Creating...' : 'Create Doctor'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setError('')
                }}
                className="rounded-lg border px-6 py-3 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="rounded-xl border bg-white shadow-sm">

        <div className="flex items-center gap-3 border-b p-5">
          <Users className="text-blue-600" size={24} />

          <div>
            <h2 className="font-bold text-slate-800">
              Doctor List
            </h2>

            <p className="text-sm text-slate-500">
              Total doctors: {doctors.length}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500">
            Loading doctors...
          </p>
        ) : doctors.length === 0 ? (
          <p className="p-6 text-slate-500">
            No doctors found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Doctor Name</th>
                  <th className="p-4">Specialization</th>
                  <th className="p-4">Qualification</th>
                  <th className="p-4">Experience</th>
                  <th className="p-4">Fee</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor.id} className="border-t">
                    <td className="p-4">{doctor.id}</td>

                    <td className="p-4 font-medium text-slate-800">
                      {doctor.full_name}
                    </td>

                    <td className="p-4">
                      {doctor.specialization}
                    </td>

                    <td className="p-4">
                      {doctor.qualification}
                    </td>

                    <td className="p-4">
                      {doctor.experience_years} years
                    </td>

                    <td className="p-4">
                      ₹{doctor.consultation_fee}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          doctor.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {doctor.is_active ? 'Active' : 'Inactive'}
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

export default AdminDoctors
