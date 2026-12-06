import { useEffect, useState } from 'react'
import api from '../api/axios'

function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/authservice/auth/patients')
      setCustomers(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Failed to load customers'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Manage Customers
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View all registered patients.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
        >
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <p className="text-sm text-slate-500">Total Customers</p>
        <h2 className="text-3xl font-bold text-slate-800 mt-2">
          {customers.length}
        </h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">
            Customer List
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-center text-slate-500">
            Loading customers...
          </p>
        ) : error ? (
          <p className="p-6 text-center text-red-600">{error}</p>
        ) : customers.length === 0 ? (
          <p className="p-6 text-center text-slate-500">
            No customers found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4">ID</th>
                  <th className="px-5 py-4">Full Name</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">{customer.id}</td>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {customer.full_name}
                    </td>
                    <td className="px-5 py-4">{customer.email}</td>
                    <td className="px-5 py-4">
                      {customer.phone || '-'}
                    </td>
                    <td className="px-5 py-4">{customer.role}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          customer.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {customer.is_active ? 'Active' : 'Inactive'}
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

export default AdminCustomers