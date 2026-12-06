
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function Plans() {
  const navigate = useNavigate()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await api.get('/plans/')
        setPlans(response.data)
      } catch (err) {
        setError(err.response?.data?.detail || 'Unable to load plans.')
      } finally {
        setLoading(false)
      }
    }

    fetchPlans()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Available Plans
          </h1>
          <p className="mt-2 text-gray-500">
            Choose a subscription plan.
          </p>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Back to Dashboard
        </button>
      </div>

      {loading && <p>Loading plans...</p>}

      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && plans.length === 0 && (
        <p className="text-gray-500">No active plans available.</p>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="rounded-xl bg-white p-6 shadow"
          >
            <h2 className="text-xl font-bold text-blue-600">
              {plan.name}
            </h2>

            <p className="mt-2 text-gray-500">
              {plan.description}
            </p>

            <p className="mt-5 text-3xl font-bold">
              ₹{plan.price}
              <span className="text-sm font-normal text-gray-500">
                {' '}/ {plan.duration}
              </span>
            </p>

            <div className="mt-5">
              <h3 className="font-semibold">Features</h3>

              <ul className="mt-2 list-disc space-y-2 pl-5 text-gray-600">
                {plan.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => navigate(`/subscribe/${plan.id}`)}
              className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Choose Plan
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Plans
