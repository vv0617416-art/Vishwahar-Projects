import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import api from '../api/axios'
import { Minus, Plus, Trash2, ShoppingCart, ArrowRight } from 'lucide-react'

export default function Cart() {
  const { cart, updateItem, removeItem, clearCart } = useCart()
  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleCheckout = async () => {
    if (!cart.items?.length) return
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/orders', { delivery_address: address, notes })
      navigate(`/checkout/${res.data.id}`, { state: { order: res.data } })
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  if (!cart.items?.length) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <ShoppingCart size={56} className="mx-auto text-stone-300 mb-4" />
      <h2 className="text-2xl font-display font-bold text-stone-700 mb-2">Your cart is empty</h2>
      <p className="text-stone-500 mb-6">Add some delicious items to get started</p>
      <Link to="/restaurants" className="btn-primary">Browse Restaurants</Link>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold text-stone-900 mb-6">Your Cart</h1>

      <div className="card mb-6">
        {cart.items.map(item => (
          <div key={item.id} className="flex items-center gap-4 p-4 border-b border-stone-50 last:border-0">
            <div className="flex-1">
              <p className="font-semibold text-stone-900">{item.menu_item?.name}</p>
              <p className="text-brand-600 text-sm font-medium">₹{item.menu_item?.price?.toFixed(2)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateItem(item.id, item.quantity - 1)}
                className="w-8 h-8 rounded-lg border border-stone-200 flex items-center justify-center hover:bg-stone-50 transition-colors">
                <Minus size={14} />
              </button>
              <span className="w-8 text-center font-semibold text-stone-900">{item.quantity}</span>
              <button onClick={() => updateItem(item.id, item.quantity + 1)}
                className="w-8 h-8 rounded-lg border border-stone-200 flex items-center justify-center hover:bg-stone-50 transition-colors">
                <Plus size={14} />
              </button>
            </div>
            <p className="w-20 text-right font-semibold text-stone-800">
              ₹{(item.menu_item?.price * item.quantity).toFixed(2)}
            </p>
            <button onClick={() => removeItem(item.id)}
              className="text-stone-300 hover:text-red-500 transition-colors ml-1">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        <div className="p-4 bg-stone-50 flex justify-between items-center">
          <span className="font-semibold text-stone-700">Total</span>
          <span className="text-xl font-display font-bold text-brand-600">₹{cart.total?.toFixed(2)}</span>
        </div>
      </div>

      <div className="card p-6 mb-6">
        <h3 className="font-semibold text-stone-800 mb-4">Delivery Details</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Delivery Address</label>
            <input className="input" placeholder="Enter your delivery address"
              value={address} onChange={e => setAddress(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Order Notes (optional)</label>
            <textarea className="input resize-none h-20" placeholder="Any special instructions…"
              value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">{error}</div>
      )}

      <button onClick={handleCheckout} disabled={loading}
        className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-base">
        {loading ? 'Processing…' : (
          <>Proceed to Payment <ArrowRight size={18} /></>
        )}
      </button>
    </div>
  )
}
