import { useEffect, useState } from 'react'
import api from '../api/axios'

function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await api.get(
          '/authservice/auth/customers'
        )

        setCustomers(response.data)
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Unable to load customers'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [])

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">

      <div className="mb-8">
        <p className="text-blue-600 font-semibold uppercase text-sm tracking-wider">
          Admin Management
        </p>

        <h1 className="text-3xl font-bold text-slate-800 mt-2">
          Customers
        </h1>

        <p className="text-slate-500 mt-2">
          View all registered customers.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-7">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-2xl">
            👥
          </div>

          <div>
            <p className="text-slate-500 text-sm font-medium">
              Total Customers
            </p>

            <h2 className="text-3xl font-bold text-slate-800">
              {loading ? '...' : customers.length}
            </h2>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">
            Customer List
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Registered customer information
          </p>
        </div>

        {loading && (
          <p className="p-6 text-slate-500">
            Loading customers...
          </p>
        )}

        {error && (
          <p className="p-6 text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && customers.length === 0 && (
          <p className="p-6 text-slate-500">
            No customers found.
          </p>
        )}

        {!loading && !error && customers.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-600 text-sm">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Registered Date</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-medium text-slate-700">
                      #{customer.id}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>

                        <span className="font-semibold text-slate-800">
                          {customer.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {customer.email}
                    </td>

                    <td className="px-6 py-4">
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                        {customer.role}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {new Date(customer.created_at).toLocaleDateString()}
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

export default Customers