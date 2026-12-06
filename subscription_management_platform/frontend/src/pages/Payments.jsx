
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function Payments() {
  const navigate = useNavigate()

  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchPayments = async () => {
      const token = localStorage.getItem('access_token')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await api.get('/payments/', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        setPayments(response.data)
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load payment history.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchPayments()
  }, [navigate])

  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading payments...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">
          Payment History
        </h1>

        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
        >
          Dashboard
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
          {error}
        </p>
      )}

      {payments.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow">
          <h2 className="text-xl font-semibold">
            No Payment Records
          </h2>

          <p className="mt-2 text-gray-500">
            Your payment history will appear here.
          </p>

          <button
            onClick={() => navigate('/plans')}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Explore Plans
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-gray-200">
              <tr>
                <th className="p-4">Payment ID</th>
                <th className="p-4">Subscription ID</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Currency</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>

            <tbody>
              {payments.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-t hover:bg-gray-50"
                >
                  <td className="p-4">{payment.id}</td>

                  <td className="p-4">
                    {payment.subscription_id}
                  </td>

                  <td className="p-4">
                    ₹{payment.amount}
                  </td>

                  <td className="p-4">
                    {payment.currency || 'INR'}
                  </td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-semibold ${
                        payment.status === 'Succeeded'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {payment.status}
                    </span>
                  </td>

                  <td className="p-4">
                    {payment.created_at
                      ? new Date(
                          payment.created_at
                        ).toLocaleDateString()
                      : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Payments
