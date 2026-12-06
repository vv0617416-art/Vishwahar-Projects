
import { useEffect, useState } from 'react'
import {
  Users,
  CalendarDays,
  Clock,
  CheckCircle,
  FileText,
  Bell,
  XCircle,
  Activity,
} from 'lucide-react'

import api from '../api/axios'

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError('')

      const [analyticsResponse, customersResponse] = await Promise.all([
        api.get('/analyticsservice/analytics/overview'),
        api.get('/authservice/auth/patients'),
      ])

      setAnalytics(
        analyticsResponse.data.data || analyticsResponse.data
      )

      setCustomers(customersResponse.data || [])
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load dashboard data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const getValue = (...keys) => {
    for (const key of keys) {
      if (analytics?.[key] !== undefined && analytics?.[key] !== null) {
        return analytics[key]
      }
    }
    return 0
  }

  const cards = [
    {
      title: 'Total Doctors',
      value: getValue('total_doctors'),
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Total Customers',
      value: customers.length,
      icon: Users,
      color: 'bg-cyan-100 text-cyan-600',
    },
    {
      title: 'Total Appointments',
      value: getValue('total_appointments'),
      icon: CalendarDays,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Pending Appointments',
      value: getValue('pending_appointments', 'pending'),
      icon: Clock,
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      title: 'Confirmed Appointments',
      value: getValue('confirmed_appointments', 'confirmed'),
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Completed Appointments',
      value: getValue('completed_appointments', 'completed'),
      icon: CheckCircle,
      color: 'bg-teal-100 text-teal-600',
    },
    {
      title: 'Rejected Appointments',
      value: getValue('rejected_appointments', 'rejected'),
      icon: XCircle,
      color: 'bg-red-100 text-red-600',
    },
    {
      title: 'Cancelled Appointments',
      value: getValue('cancelled_appointments', 'cancelled'),
      icon: CalendarDays,
      color: 'bg-orange-100 text-orange-600',
    },
    {
      title: 'Medical Records',
      value: getValue('total_medical_records', 'medical_records'),
      icon: FileText,
      color: 'bg-indigo-100 text-indigo-600',
    },
    {
      title: 'Notifications',
      value: getValue('total_notifications', 'notifications'),
      icon: Bell,
      color: 'bg-pink-100 text-pink-600',
    },
  ]

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-lg font-medium text-blue-600">
          Loading dashboard...
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Healthcare Management Overview
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
        >
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {analytics && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {cards.map((card) => {
              const Icon = card.icon

              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {card.title}
                      </p>

                      <h2 className="mt-3 text-3xl font-bold text-slate-800">
                        {card.value}
                      </h2>
                    </div>

                    <div className={`rounded-xl p-4 ${card.color}`}>
                      <Icon size={25} />
                    </div>
                  </div>
                </div>
              )
            })}

          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <Activity className="text-blue-600" size={26} />

              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Healthcare Platform Analytics
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Overview retrieved from the Analytics Microservice.
                </p>
              </div>
            </div>
          </div>
        </>
      )}

    </div>
  )
}

export default AdminDashboard
