
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CreditCard } from 'lucide-react'
import api from '../services/api'

function Payment() {
  const { subscriptionId } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePayment = async () => {
    const token = localStorage.getItem('access_token')

    if (!token) {
      navigate('/login')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await api.post(
        '/payments/checkout',
        { subscription_id: Number(subscriptionId) },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      window.location.href = response.data.checkout_url
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to start payment.'
      )
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-lg">
        <CreditCard className="mx-auto mb-4 text-blue-600" size={48} />

        <h1 className="text-2xl font-bold text-gray-800">
          Complete Your Payment
        </h1>

        <p className="mt-3 text-gray-500">
          Subscription ID: {subscriptionId}
        </p>

        {error && (
          <p className="mt-4 text-sm text-red-600">{error}</p>
        )}

        <button
          onClick={handlePayment}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? 'Redirecting...' : 'Pay with Stripe'}
        </button>

        <button
          onClick={() => navigate('/dashboard')}
          className="mt-3 w-full rounded-lg border py-3 text-gray-700"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  )
}

export default Payment
