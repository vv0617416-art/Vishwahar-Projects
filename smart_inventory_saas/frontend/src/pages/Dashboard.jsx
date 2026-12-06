
import { useEffect, useState } from 'react'
import {
  Boxes,
  ShoppingCart,
  AlertTriangle,
  Bell,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function Dashboard() {
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [lowStock, setLowStock] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  async function loadDashboard() {
    setLoading(true)

    const results = await Promise.allSettled([
      api.get('/inventory/products'),
      api.get('/orders'),
      api.get('/inventory/products/low-stock'),
      api.get('/notifications'),
    ])

    const [productResult, orderResult, stockResult, notificationResult] =
      results

    function getList(result) {
      if (result.status !== 'fulfilled') return null

      const data = result.value.data
      return Array.isArray(data) ? data : data?.items ?? []
    }

    const productData = getList(productResult)
    const orderData = getList(orderResult)
    const stockData = getList(stockResult)
    const notificationData = getList(notificationResult)

    if (productData !== null) setProducts(productData)
    if (orderData !== null) setOrders(orderData)
    if (stockData !== null) setLowStock(stockData)
    if (notificationData !== null) setNotifications(notificationData)

    if (results.every((result) => result.status === 'rejected')) {
      toast.error('Could not load dashboard data. Check backend services.')
    } else if (results.some((result) => result.status === 'rejected')) {
      toast.error('Some dashboard information could not be loaded.')
    }

    setLoading(false)
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const stats = [
    {
      title: 'Total Products',
      value: products.length,
      description: 'Products in inventory',
      icon: Boxes,
      color: 'bg-green-100 text-blue-700',
      path: '/inventory',
    },
    {
      title: 'Total Orders',
      value: orders.length,
      description: 'Orders received',
      icon: ShoppingCart,
      color: 'bg-purple-100 text-purple-700',
      path: '/orders',
    },
    {
      title: 'Low Stock Items',
      value: lowStock.length,
      description: 'Products need attention',
      icon: AlertTriangle,
      color: 'bg-amber-100 text-amber-700',
      path: '/inventory',
    },
    {
      title: 'Notifications',
      value: notifications.length,
      description: 'Inventory updates',
      icon: Bell,
      color: 'bg-green-100 text-green-700',
      path: '/notifications',
    },
  ]

  return (
    <main className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-blue-600">OVERVIEW</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Dashboard
          </h1>
          <p className="mt-2 text-slate-500">
            Monitor your inventory and order operations in one place.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <Link
              key={stat.title}
              to={stat.path}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-lg p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
                <ArrowUpRight size={19} className="text-slate-400" />
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                {stat.title}
              </p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {loading ? '...' : stat.value}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {stat.description}
              </p>
            </Link>
          )
        })}
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
              <TrendingUp size={24} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Inventory Overview
              </h2>
              <p className="text-sm text-slate-500">
                Current products in your inventory
              </p>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="px-3 py-3 font-semibold">Product</th>
                  <th className="px-3 py-3 font-semibold">SKU</th>
                  <th className="px-3 py-3 font-semibold">Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 5).map((product, index) => (
                  <tr
                    key={product.id ?? product.product_id ?? index}
                    className="border-b last:border-0"
                  >
                    <td className="px-3 py-4 font-medium text-slate-800">
                      {product.name ?? product.product_name ?? 'Product'}
                    </td>
                    <td className="px-3 py-4 text-slate-500">
                      {product.sku ?? '—'}
                    </td>
                    <td className="px-3 py-4 font-semibold text-slate-700">
                      {product.available_stock ?? '—'}
                    </td>
                  </tr>
                ))}

                {!loading && products.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-3 py-8 text-center text-slate-500">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Link
            to="/inventory"
            className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            View all products →
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-3 text-amber-700">
              <AlertTriangle size={23} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Stock Alerts</h2>
              <p className="text-sm text-slate-500">Low stock monitoring</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {lowStock.slice(0, 5).map((product, index) => (
              <div
                key={product.id ?? product.product_id ?? index}
                className="rounded-lg bg-amber-50 p-3"
              >
                <p className="font-semibold text-slate-800">
                  {product.name ?? product.product_name ?? 'Product'}
                </p>
                <p className="mt-1 text-xs text-amber-800">
                  Stock: {product.available_stock ?? '—'}
                </p>
              </div>
            ))}

            {!loading && lowStock.length === 0 && (
              <p className="text-sm text-slate-500">
                No low-stock products found.
              </p>
            )}
          </div>

          <div className="mt-5 border-t pt-4">
            <div className="flex items-center gap-2">
              <Bell size={18} className="text-slate-500" />
              <h3 className="font-semibold text-slate-800">
                Recent Notifications
              </h3>
            </div>
            {notifications.slice(0, 3).map((notification, index) => (
              <p
                key={notification.id ?? notification.notification_id ?? index}
                className="mt-3 text-sm text-slate-600"
              >
                {notification.title ??
                  notification.message ??
                  notification.description ??
                  'Inventory update'}
              </p>
            ))}
            {!loading && notifications.length === 0 && (
              <p className="mt-2 text-sm text-slate-500">
                No notifications yet.
              </p>
            )}
            <Link
              to="/notifications"
              className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              View notifications →
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
