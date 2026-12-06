import { useState, useEffect } from 'react'
import api from '../api/axios'
import { Package, Clock, CheckCircle, Truck, XCircle, ChefHat } from 'lucide-react'

const STATUS_CONFIG = {
  pending:          { label: 'Pending Payment', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  confirmed:        { label: 'Confirmed',        color: 'bg-blue-100 text-blue-700',   icon: CheckCircle },
  preparing:        { label: 'Preparing',        color: 'bg-purple-100 text-purple-700', icon: ChefHat },
  out_for_delivery: { label: 'On the Way',       color: 'bg-orange-100 text-orange-700', icon: Truck },
  delivered:        { label: 'Delivered',        color: 'bg-green-100 text-green-700',  icon: CheckCircle },
  canceled:         { label: 'Canceled',         color: 'bg-red-100 text-red-700',      icon: XCircle },
}

const STEPS = ['confirmed', 'preparing', 'out_for_delivery', 'delivered']

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    api.get('/orders/my').then(r => {
      setOrders(r.data)
      setLoading(false)
    })
  }, [])

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full mx-auto" />
    </div>
  )

  if (!orders.length) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <Package size={56} className="mx-auto text-stone-300 mb-4" />
      <h2 className="text-2xl font-display font-bold text-stone-700 mb-2">No orders yet</h2>
      <p className="text-stone-500">Place your first order to get started</p>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold text-stone-900 mb-6">My Orders</h1>
      <div className="space-y-4">
        {orders.map(order => {
          const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
          const Icon = cfg.icon
          const isExpanded = expanded === order.id
          const stepIdx = STEPS.indexOf(order.status)

          return (
            <div key={order.id} className="card">
              <div
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-stone-50 transition-colors"
                onClick={() => setExpanded(isExpanded ? null : order.id)}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cfg.color}`}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-stone-900">Order #{order.id}</p>
                    <p className="text-stone-500 text-sm">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-stone-900">₹{order.total_amount?.toFixed(2)}</p>
                  <span className={`badge ${cfg.color} mt-1`}>{cfg.label}</span>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-stone-100 p-5">
                  {/* Progress bar */}
                  {order.payment_status === 'paid' && order.status !== 'canceled' && (
                    <div className="mb-5">
                      <div className="flex justify-between mb-2">
                        {STEPS.map((step, i) => (
                          <div key={step} className={`flex-1 text-center text-xs font-medium ${
                            i <= stepIdx ? 'text-brand-600' : 'text-stone-300'
                          }`}>
                            {STATUS_CONFIG[step]?.label}
                          </div>
                        ))}
                      </div>
                      <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-500 rounded-full transition-all duration-700"
                          style={{ width: `${((stepIdx + 1) / STEPS.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Items */}
                  <h4 className="font-semibold text-stone-700 mb-2 text-sm">Items</h4>
                  <div className="space-y-1 mb-4">
                    {order.items?.map(item => (
                      <div key={item.id} className="flex justify-between text-sm text-stone-600">
                        <span>{item.item_name} × {item.quantity}</span>
                        <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  {order.delivery_address && (
                    <p className="text-sm text-stone-500">📍 {order.delivery_address}</p>
                  )}
                  <div className="flex gap-2 mt-3">
                    <span className={`badge ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      Payment: {order.payment_status}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
