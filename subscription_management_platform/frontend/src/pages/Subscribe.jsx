
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'

function Subscribe() {
  const { planId } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubscribe = async () => {
    const token = localStorage.getItem('access_token')

    if (!token) {
      navigate('/login')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await api.post(
        '/subscriptions/',
        { plan_id: Number(planId) },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      navigate(`/payment/${response.data.id}`)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to create subscription.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-gray-800">
          Confirm Subscription
        </h1>

        <p className="mt-3 text-gray-500">
          You are subscribing to Plan ID: {planId}
        </p>

        {error && (
          <p className="mt-4 text-sm text-red-600">{error}</p>
        )}

        <button
          onClick={handleSubscribe}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? 'Processing...' : 'Confirm Subscription'}
        </button>

        <button
          onClick={() => navigate('/plans')}
          className="mt-3 w-full rounded-lg border py-3 text-gray-700"
        >
          Back to Plans
        </button>
      </div>
    </div>
  )
}

export default Subscribe
