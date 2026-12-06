
import { useEffect, useState } from 'react'
import { FileText, RefreshCw } from 'lucide-react'
import api from '../api/axios'

function AdminMedicalRecords() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchRecords = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/recordservice/records/')
      setRecords(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load medical records.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecords()
  }, [])

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Medical Records
          </h1>
          <p className="mt-2 text-slate-500">
            View all patient medical records.
          </p>
        </div>

        <button
          onClick={fetchRecords}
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
          <FileText size={25} className="text-blue-600" />

          <div>
            <h2 className="font-bold text-slate-800">
              Patient Medical Records
            </h2>
            <p className="text-sm text-slate-500">
              Total records: {records.length}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500">
            Loading medical records...
          </p>
        ) : records.length === 0 ? (
          <p className="p-6 text-slate-500">
            No medical records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Patient ID</th>
                  <th className="p-4">Doctor ID</th>
                  <th className="p-4">Appointment ID</th>
                  <th className="p-4">Record Type</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Diagnosis</th>
                  <th className="p-4">Prescription</th>
                  <th className="p-4">Record Date</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record.id} className="border-t hover:bg-slate-50">
                    <td className="p-4 font-medium">
                      {record.id}
                    </td>
                    <td className="p-4">{record.patient_id}</td>
                    <td className="p-4">{record.doctor_id}</td>
                    <td className="p-4">
                      {record.appointment_id ?? '-'}
                    </td>
                    <td className="p-4">{record.record_type}</td>
                    <td className="p-4">{record.title}</td>
                    <td className="p-4">{record.diagnosis || '-'}</td>
                    <td className="p-4">{record.prescription || '-'}</td>
                    <td className="p-4">{record.record_date}</td>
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

export default AdminMedicalRecords
