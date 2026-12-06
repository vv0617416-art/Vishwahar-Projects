
import { useEffect, useState } from 'react'
import api from '../services/api'

function AdminSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        const token = localStorage.getItem('access_token')

        const response = await api.get('/subscriptions/admin/all', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        setSubscriptions(response.data)
      } catch (error) {
        setError(
          error.response?.data?.detail || 'Unable to load subscriptions'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchSubscriptions()
  }, [])

  if (loading) {
    return <p className="text-gray-500">Loading subscriptions...</p>
  }

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold text-gray-800">
        All Subscriptions
      </h1>

      <p className="mb-6 text-gray-500">
        View and monitor all customer subscriptions.
      </p>

      {error && (
        <p className="mb-4 text-red-600">{error}</p>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-4">ID</th>
              <th className="p-4">Customer ID</th>
              <th className="p-4">Plan</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Duration</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {subscriptions.map((subscription) => (
              <tr key={subscription.id} className="border-t">
                <td className="p-4">{subscription.id}</td>
                <td className="p-4">{subscription.customer_id}</td>
                <td className="p-4">{subscription.plan_name}</td>
                <td className="p-4">₹{subscription.amount}</td>
                <td className="p-4">{subscription.duration}</td>
                <td className="p-4">{subscription.status}</td>
              </tr>
            ))}

            {subscriptions.length === 0 && (
              <tr>
                <td colSpan="6" className="p-6 text-center text-gray-500">
                  No subscriptions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminSubscriptions
