
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Package, Activity, IndianRupee } from 'lucide-react'
import api from '../services/api'

function Analytics() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAnalytics = async () => {
      const token = localStorage.getItem('access_token')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await api.get('/analytics/dashboard', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        setData(response.data)
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Unable to load analytics.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [navigate])

  const cards = data
    ? [
        {
          title: 'Total Customers',
          value: data.total_customers,
          icon: Users,
        },
        {
          title: 'Total Subscriptions',
          value: data.total_subscriptions,
          icon: Package,
        },
        {
          title: 'Active Subscriptions',
          value: data.active_subscriptions,
          icon: Activity,
        },
        {
          title: 'Total Revenue',
          value: `₹${data.total_revenue}`,
          icon: IndianRupee,
        },
      ]
    : []

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">
          Analytics Dashboard
        </h1>

        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Back
        </button>
      </div>

      {loading && <p>Loading analytics...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {data && (
        <>
          <p className="mb-6 text-gray-500">
            Admin ID: {data.admin_id}
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon

              return (
                <div
                  key={card.title}
                  className="rounded-xl bg-white p-6 shadow"
                >
                  <Icon className="mb-4 text-blue-600" size={32} />
                  <p className="text-gray-500">{card.title}</p>
                  <h2 className="mt-2 text-2xl font-bold">
                    {card.value}
                  </h2>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

export default Analytics
