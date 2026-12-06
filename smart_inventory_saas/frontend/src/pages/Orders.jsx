
import { useEffect, useState } from 'react'
import {
  ShoppingCart,
  RefreshCw,
  AlertCircle,
  Check,
  Plus,
  Trash2,
} from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

const STATUS_OPTIONS = ['Confirmed', 'Cancelled', 'Completed']

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [items, setItems] = useState([
    { product_id: '', quantity: 1 },
  ])

  async function loadOrders() {
    setLoading(true)
    try {
      const response = await api.get('/orders')
      const data = response.data
      setOrders(Array.isArray(data) ? data : data?.items ?? [])
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Unable to load orders')
    } finally {
      setLoading(false)
    }
  }

  async function loadProducts() {
    try {
      const response = await api.get('/inventory/products')
      const data = response.data
      setProducts(Array.isArray(data) ? data : data?.items ?? [])
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Unable to load products')
    }
  }

  useEffect(() => {
    loadOrders()
    loadProducts()
  }, [])

  function addItem() {
    setItems((current) => [...current, { product_id: '', quantity: 1 }])
  }

  function updateItem(index, field, value) {
    setItems((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    )
  }

  function removeItem(index) {
    setItems((current) => current.filter((_, i) => i !== index))
  }

  async function createOrder(event) {
    event.preventDefault()

    const selectedItems = items.map((item) => ({
      product_id: Number(item.product_id),
      quantity: Number(item.quantity),
    }))

    if (
      selectedItems.some(
        (item) =>
          !item.product_id ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1,
      )
    ) {
      toast.error('Select a product and enter a valid quantity for every item')
      return
    }

    if (new Set(selectedItems.map((item) => item.product_id)).size !== selectedItems.length) {
      toast.error('Each product can appear only once. Remove duplicate products.')
      return
    }

    setSaving(true)
    try {
      const response = await api.post('/orders', { items: selectedItems })
      toast.success(`Order #${response.data.id} created successfully`)
      setItems([{ product_id: '', quantity: 1 }])
      setShowForm(false)
      await loadOrders()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Unable to create order')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(order, newStatus) {
    if (!order.id || newStatus === order.status) return
    setUpdatingId(order.id)

    try {
      await api.patch(`/orders/${order.id}/status`, { status: newStatus })
      toast.success(`Order #${order.id} updated to ${newStatus}`)
      await loadOrders()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Unable to update order status')
    } finally {
      setUpdatingId(null)
    }
  }

  const completedCount = orders.filter(
    (order) => String(order.status).toLowerCase() === 'completed',
  ).length

  const cancelledCount = orders.filter(
    (order) => String(order.status).toLowerCase() === 'cancelled',
  ).length

  function getStatusClass(status) {
    const normalized = String(status ?? '').toLowerCase()
    if (normalized === 'completed') return 'bg-green-100 text-green-800'
    if (normalized === 'cancelled') return 'bg-red-100 text-red-800'
    if (normalized === 'confirmed') return 'bg-blue-100 text-blue-800'
    return 'bg-amber-100 text-amber-800'
  }

  return (
    <main className="mx-auto max-w-7xl">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <ShoppingCart size={25} />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Orders</h1>
          </div>
          <p className="mt-2 text-slate-500">Create and monitor customer orders.</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowForm((value) => !value)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={17} />
            {showForm ? 'Close Form' : 'Create Order'}
          </button>
          <button
            onClick={() => { loadOrders(); loadProducts() }}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={createOrder} className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Create New Order</h2>

          {items.map((item, index) => (
            <div key={index} className="mb-3 grid gap-3 sm:grid-cols-[1fr_140px_auto]">
              <select
                required
                value={item.product_id}
                onChange={(event) => updateItem(index, 'product_id', event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="">Select product</option>
                {products.filter((product) => !product.is_deleted).map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} — Stock: {product.available_stock}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                required
                value={item.quantity}
                onChange={(event) => updateItem(index, 'quantity', event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
                placeholder="Quantity"
              />

              <button
                type="button"
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
                className="flex items-center justify-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-red-600 disabled:opacity-40"
              >
                <Trash2 size={16} />
                Remove
              </button>
            </div>
          ))}

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={addItem}
              className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              + Add Another Product
            </button>
            <button
              type="submit"
              disabled={saving || products.length === 0}
              className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Submit Order'}
            </button>
          </div>
        </form>
      )}

      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Orders</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{loading ? '...' : orders.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Completed Orders</p>
          <p className="mt-2 text-3xl font-bold text-green-700">{loading ? '...' : completedCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Cancelled Orders</p>
          <p className="mt-2 text-3xl font-bold text-red-600">{loading ? '...' : cancelledCount}</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b p-5">
          <h2 className="text-lg font-bold text-slate-900">Order List</h2>
          <p className="mt-1 text-sm text-slate-500">View orders and update their status.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Order ID</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Total Amount</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order, index) => {
                const status = String(order.status ?? 'Pending')
                const orderId = order.id ?? order.order_id
                const amount = order.total_amount ?? order.total_price ?? order.total

                return (
                  <tr key={orderId ?? index} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-800">#{orderId ?? index + 1}</td>
                    <td className="px-5 py-4 text-slate-600">{order.customer_name ?? order.user_name ?? order.customer_id ?? order.user_id ?? '—'}</td>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {amount != null ? `₹${Number(amount).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(status)}`}>{status}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={status}
                          disabled={loading || updatingId === orderId || !orderId}
                          onChange={(event) => updateStatus(order, event.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                        >
                          {!STATUS_OPTIONS.includes(status) && <option value={status}>{status}</option>}
                          {STATUS_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                        </select>
                        {updatingId === orderId && <RefreshCw size={16} className="animate-spin text-blue-600" />}
                        {updatingId !== orderId && STATUS_OPTIONS.includes(status) && <Check size={16} className="text-slate-400" />}
                      </div>
                    </td>
                  </tr>
                )
              })}

              {!loading && orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center">
                    <AlertCircle size={28} className="mx-auto text-slate-400" />
                    <p className="mt-3 font-medium text-slate-700">No orders found</p>
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-500">Loading orders...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
