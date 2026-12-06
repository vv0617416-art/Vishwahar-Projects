
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function ManagePlans() {
  const navigate = useNavigate()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    duration: 'Monthly',
    features: '',
  })

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('access_token')}`,
  })

  const fetchPlans = async () => {
    try {
      const response = await api.get('/plans/', {
        headers: getHeaders(),
      })
      setPlans(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to load plans.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlans()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')

    try {
      await api.post(
        '/plans/',
        {
          name: form.name,
          description: form.description || null,
          price: Number(form.price),
          duration: form.duration,
          features: form.features
            .split(',')
            .map((feature) => feature.trim())
            .filter(Boolean),
        },
        { headers: getHeaders() }
      )

      setForm({
        name: '',
        description: '',
        price: '',
        duration: 'Monthly',
        features: '',
      })

      await fetchPlans()
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to create plan.')
    }
  }

  const handleDeactivate = async (planId) => {
    try {
      await api.patch(
        `/plans/${planId}/deactivate`,
        {},
        { headers: getHeaders() }
      )
      await fetchPlans()
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to deactivate plan.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Manage Plans</h1>
        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Dashboard
        </button>
      </div>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <form
        onSubmit={handleCreate}
        className="mb-8 max-w-2xl space-y-4 rounded-xl bg-white p-6 shadow"
      >
        <h2 className="text-xl font-bold">Create New Plan</h2>

        <input
          className="w-full rounded-lg border p-3"
          placeholder="Plan name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          minLength={2}
          required
        />

        <textarea
          className="w-full rounded-lg border p-3"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        <input
          type="number"
          min="0.01"
          step="0.01"
          className="w-full rounded-lg border p-3"
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          required
        />

        <select
          className="w-full rounded-lg border p-3"
          value={form.duration}
          onChange={(e) => setForm({ ...form, duration: e.target.value })}
        >
          <option value="Monthly">Monthly</option>
          <option value="Yearly">Yearly</option>
        </select>

        <input
          className="w-full rounded-lg border p-3"
          placeholder="Features (comma separated)"
          value={form.features}
          onChange={(e) => setForm({ ...form, features: e.target.value })}
          required
        />

        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white"
        >
          Create Plan
        </button>
      </form>

      <h2 className="mb-4 text-xl font-bold">Existing Plans</h2>

      {loading && <p>Loading plans...</p>}

      <div className="grid gap-5 md:grid-cols-2">
        {plans.map((plan) => (
          <div key={plan.id} className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-xl font-bold">{plan.name}</h3>
            <p className="mt-2 text-gray-500">{plan.description}</p>
            <p className="mt-3 font-semibold">
              ₹{plan.price} / {plan.duration}
            </p>
            <p className="mt-2 text-sm">
              Status: {plan.is_active ? 'Active' : 'Inactive'}
            </p>

            {plan.is_active && (
              <button
                onClick={() => handleDeactivate(plan.id)}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-white"
              >
                Deactivate
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default ManagePlans
