
import { useEffect, useState } from 'react'
import api from '../services/api'

function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const token = localStorage.getItem('access_token')

        const response = await api.get('/auth/customers', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        setCustomers(response.data)
      } catch (error) {
        setError(
          error.response?.data?.detail || 'Unable to load customers'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [])

  if (loading) {
    return <p className="text-gray-500">Loading customers...</p>
  }

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold text-gray-800">
        All Customers
      </h1>

      <p className="mb-6 text-gray-500">
        View registered customer details.
      </p>

      {error && (
        <p className="mb-4 text-red-600">{error}</p>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-4">Customer ID</th>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
            </tr>
          </thead>

          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id} className="border-t">
                <td className="p-4">{customer.id}</td>
                <td className="p-4">{customer.name}</td>
                <td className="p-4">{customer.email}</td>
                <td className="p-4">{customer.role}</td>
              </tr>
            ))}

            {customers.length === 0 && (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Customers
