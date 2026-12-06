
import { useEffect, useState } from 'react'
import api from '../services/api'

function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const token = localStorage.getItem('access_token')

        const response = await api.get('/payments/admin/all', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        setPayments(response.data)
      } catch (error) {
        setError(
          error.response?.data?.detail || 'Unable to load payments'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchPayments()
  }, [])

  if (loading) {
    return <p className="text-gray-500">Loading payments...</p>
  }

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold text-gray-800">
        All Payments
      </h1>

      <p className="mb-6 text-gray-500">
        View all customer payment transactions.
      </p>

      {error && (
        <p className="mb-4 text-red-600">{error}</p>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-4">Payment ID</th>
              <th className="p-4">Customer ID</th>
              <th className="p-4">Subscription ID</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id} className="border-t">
                <td className="p-4">{payment.id}</td>
                <td className="p-4">{payment.customer_id}</td>
                <td className="p-4">{payment.subscription_id}</td>
                <td className="p-4">₹{payment.amount}</td>
                <td className="p-4">{payment.status}</td>
              </tr>
            ))}

            {payments.length === 0 && (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">
                  No payments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminPayments
