
import { useEffect, useState } from 'react'
import api from '../api/axios'

function MyMedicalRecords() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchRecords = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/recordservice/records/my')
      setRecords(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load medical records'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecords()
  }, [])

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            My Medical Records
          </h1>
          <p className="mt-2 text-slate-600">
            View your diagnosis and prescription details.
          </p>
        </div>

        <button
          onClick={fetchRecords}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      {loading && (
        <p className="mt-6 text-slate-600">Loading medical records...</p>
      )}

      {error && (
        <p className="mt-6 text-red-600">{error}</p>
      )}

      {!loading && !error && (
        <div className="mt-6 space-y-4">
          {records.map((record) => (
            <div
              key={record.id}
              className="rounded-xl bg-white p-6 shadow"
            >
              <h2 className="text-xl font-semibold text-slate-800">
                {record.title}
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-slate-500">Record ID</p>
                  <p className="font-medium">{record.id}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Record Type</p>
                  <p className="font-medium">{record.record_type}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Doctor ID</p>
                  <p className="font-medium">{record.doctor_id}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Record Date</p>
                  <p className="font-medium">{record.record_date}</p>
                </div>

                <div className="md:col-span-2">
                  <p className="text-sm text-slate-500">Diagnosis</p>
                  <p className="font-medium">{record.diagnosis}</p>
                </div>

                <div className="md:col-span-2">
                  <p className="text-sm text-slate-500">Prescription</p>
                  <p className="font-medium">{record.prescription}</p>
                </div>
              </div>
            </div>
          ))}

          {records.length === 0 && (
            <div className="rounded-xl bg-white p-6 text-center text-slate-500 shadow">
              No medical records found.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default MyMedicalRecords
