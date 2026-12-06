
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function MySubscriptions() {
  const navigate = useNavigate()
  const [subscriptions, setSubscriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = localStorage.getItem('access_token')

  const headers = {
    Authorization: `Bearer ${token}`,
  }

  const fetchSubscriptions = async () => {
    try {
      const response = await api.get('/subscriptions/', { headers })
      setSubscriptions(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load subscriptions.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    fetchSubscriptions()
  }, [navigate])

  const handleCancel = async (subscriptionId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this subscription?'
    )

    if (!confirmed) return

    try {
      await api.patch(
        `/subscriptions/${subscriptionId}/cancel`,
        {},
        { headers }
      )

      await fetchSubscriptions()
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to cancel subscription.'
      )
    }
  }

  if (loading) {
    return <div className="p-10 text-center">Loading subscriptions...</div>
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Subscriptions</h1>

        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Dashboard
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
          {error}
        </p>
      )}

      {subscriptions.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow">
          <p className="text-gray-500">No subscriptions found.</p>

          <button
            onClick={() => navigate('/plans')}
            className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white"
          >
            Explore Plans
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {subscriptions.map((subscription) => (
            <div
              key={subscription.id}
              className="rounded-xl bg-white p-6 shadow"
            >
              <h2 className="text-xl font-bold">
                {subscription.plan_name}
              </h2>

              <p className="mt-3">
                Amount: ₹{subscription.amount}
              </p>

              <p>Duration: {subscription.duration}</p>

              <p>
                Status:{' '}
                <span className="font-semibold">
                  {subscription.status}
                </span>
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Start Date: {subscription.start_date || 'Not started'}
              </p>

              <p className="text-sm text-gray-500">
                End Date: {subscription.end_date || 'Not started'}
              </p>

              {subscription.status === 'Active' && (
                <button
                  onClick={() => handleCancel(subscription.id)}
                  className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                  Cancel Subscription
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MySubscriptions
