import { useEffect, useState } from 'react'
import api from '../api/axios'

function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await api.get('/paymentservice/payments/')
        setPayments(response.data)
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load payment records.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchPayments()
  }, [])

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Success':
        return 'bg-green-100 text-green-700'
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'Failed':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          All Payments
        </h1>

        <p className="text-slate-500 mt-2">
          View all customer payment records.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-6">
        <p className="text-slate-500 font-medium">
          Total Payments
        </p>

        <p className="text-3xl font-bold text-blue-600 mt-2">
          {payments.length}
        </p>
      </div>

      {loading && (
        <p className="text-slate-500">Loading payments...</p>
      )}

      {error && (
        <p className="bg-red-50 text-red-600 p-4 rounded-lg">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">

          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-4">Payment ID</th>
                <th className="p-4">Booking ID</th>
                <th className="p-4">Customer ID</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Method</th>
                <th className="p-4">Status</th>
                <th className="p-4">Transaction Reference</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>

            <tbody>
              {payments.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="p-4 font-semibold">
                    #{payment.id}
                  </td>

                  <td className="p-4">
                    #{payment.booking_id}
                  </td>

                  <td className="p-4">
                    {payment.user_id}
                  </td>

                  <td className="p-4 font-semibold">
                    ₹{payment.amount}
                  </td>

                  <td className="p-4">
                    {payment.payment_method}
                  </td>

                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(payment.status)}`}>
                      {payment.status}
                    </span>
                  </td>

                  <td className="p-4 text-sm">
                    {payment.transaction_reference}
                  </td>

                  <td className="p-4 text-sm text-slate-500">
                    {payment.created_at
                      ? new Date(payment.created_at).toLocaleDateString()
                      : '-'}
                  </td>
                </tr>
              ))}

              {payments.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="p-8 text-center text-slate-500"
                  >
                    No payment records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

        </div>
      )}
    </div>
  )
}

export default AdminPayments