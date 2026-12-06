
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api/axios'

function DoctorMedicalRecords() {
  const [searchParams] = useSearchParams()

  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    patient_id: searchParams.get('patient_id') || '',
    appointment_id: searchParams.get('appointment_id') || '',
    record_type: 'Consultation',
    title: '',
    description: '',
    diagnosis: '',
    prescription: '',
    record_date: new Date().toLocaleDateString('en-CA'),
  })

  const fetchRecords = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/recordservice/records/doctor')
      setRecords(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to load medical records')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecords()
  }, [])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      const payload = {
        patient_id: Number(form.patient_id),
        appointment_id: form.appointment_id
          ? Number(form.appointment_id)
          : null,
        record_type: form.record_type,
        title: form.title,
        description: form.description,
        diagnosis: form.diagnosis || null,
        prescription: form.prescription || null,
        record_date: form.record_date,
      }

      await api.post('/recordservice/records/', payload)

      setSuccess('Medical record created successfully!')

      setForm({
        patient_id: '',
        appointment_id: '',
        record_type: 'Consultation',
        title: '',
        description: '',
        diagnosis: '',
        prescription: '',
        record_date: new Date().toLocaleDateString('en-CA'),
      })

      await fetchRecords()
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to create medical record')
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800">
        Patient Medical Records
      </h1>

      <p className="mt-2 text-slate-600">
        Create and view patient medical records.
      </p>

      {success && (
        <p className="mt-5 rounded-lg bg-green-100 p-3 text-green-700">
          {success}
        </p>
      )}

      {error && (
        <p className="mt-5 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 rounded-xl bg-white p-6 shadow">
        <h2 className="mb-5 text-xl font-semibold text-slate-800">
          Create Medical Record
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Patient ID</label>
            <input
              type="number"
              name="patient_id"
              min="1"
              value={form.patient_id}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
              placeholder="Enter Patient ID"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Appointment ID (Optional)
            </label>
            <input
              type="number"
              name="appointment_id"
              min="1"
              value={form.appointment_id}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Enter Appointment ID"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Record Type</label>
            <select
              name="record_type"
              value={form.record_type}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            >
              <option value="Consultation">Consultation</option>
              <option value="Prescription">Prescription</option>
              <option value="Lab Report">Lab Report</option>
              <option value="Diagnosis">Diagnosis</option>
              <option value="Vaccination">Vaccination</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Record Date</label>
            <input
              type="date"
              name="record_date"
              value={form.record_date}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              minLength="3"
              maxLength="200"
              className="w-full rounded-lg border p-3"
              placeholder="Enter record title"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              minLength="5"
              rows="3"
              className="w-full rounded-lg border p-3"
              placeholder="Enter record description"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">Diagnosis</label>
            <textarea
              name="diagnosis"
              value={form.diagnosis}
              onChange={handleChange}
              rows="3"
              className="w-full rounded-lg border p-3"
              placeholder="Enter diagnosis"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">Prescription</label>
            <textarea
              name="prescription"
              value={form.prescription}
              onChange={handleChange}
              rows="3"
              className="w-full rounded-lg border p-3"
              placeholder="Enter prescription"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-5 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Create Medical Record
        </button>
      </form>

      <div className="mt-8">
        <h2 className="text-xl font-semibold text-slate-800">
          My Created Records
        </h2>

        {loading && <p className="mt-4">Loading records...</p>}

        {!loading && records.length === 0 && (
          <p className="mt-4 rounded-lg bg-white p-5 text-slate-500 shadow">
            No medical records found.
          </p>
        )}

        {!loading && records.length > 0 && (
          <div className="mt-4 space-y-4">
            {records.map((record) => (
              <div key={record.id} className="rounded-xl bg-white p-5 shadow">
                <h3 className="text-lg font-semibold text-slate-800">
                  {record.title}
                </h3>

                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <p><span className="text-slate-500">Record ID:</span> {record.id}</p>
                  <p><span className="text-slate-500">Patient ID:</span> {record.patient_id}</p>
                  <p><span className="text-slate-500">Record Type:</span> {record.record_type}</p>
                  <p><span className="text-slate-500">Record Date:</span> {record.record_date}</p>
                  <p className="md:col-span-2"><span className="text-slate-500">Description:</span> {record.description}</p>
                  <p className="md:col-span-2"><span className="text-slate-500">Diagnosis:</span> {record.diagnosis || '-'}</p>
                  <p className="md:col-span-2"><span className="text-slate-500">Prescription:</span> {record.prescription || '-'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default DoctorMedicalRecords
