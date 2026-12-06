import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

function Payment() {
  const navigate = useNavigate()

  const booking = JSON.parse(
    localStorage.getItem('currentBooking') || 'null'
  )

  const [paymentMethod, setPaymentMethod] = useState('Card')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePayment = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await api.post('/paymentservice/payments/', {
        booking_id: booking.id,
        payment_method: paymentMethod,
        simulate_success: true,
      })

      localStorage.removeItem('currentBooking')

      alert('Payment successful!')
      navigate('/my-bookings')
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Payment failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>No booking found. Please book an event first.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">

        <h1 className="text-3xl font-bold text-blue-600 mb-6">
          Payment
        </h1>

        <div className="bg-gray-50 p-5 rounded-lg mb-6 space-y-3">
          <p><strong>Booking ID:</strong> {booking.id}</p>
          <p><strong>Quantity:</strong> {booking.quantity}</p>
          <p><strong>Total Amount:</strong> ₹{booking.total_amount}</p>
          <p><strong>Status:</strong> {booking.status}</p>
        </div>

        <form onSubmit={handlePayment}>
          <label className="block font-medium mb-2">
            Payment Method
          </label>

          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full border rounded-lg px-4 py-3 mb-6"
          >
            <option value="Card">Card</option>
            <option value="UPI">UPI</option>
            <option value="Net Banking">Net Banking</option>
          </select>

          {error && (
            <p className="text-red-600 mb-4">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Pay Now'}
          </button>
        </form>

        <p className="text-xs text-gray-500 mt-4">
          Demo payment simulation only. No real money will be charged.
        </p>

      </div>
    </div>
  )
}

export default Payment