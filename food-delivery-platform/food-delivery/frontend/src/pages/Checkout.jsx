import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import api from '../api/axios'
import { CheckCircle, CreditCard, Lock } from 'lucide-react'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder')

function PaymentForm({ order, onSuccess }) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true)
    setError('')

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.origin + '/orders' },
      redirect: 'if_required',
    })

    if (stripeError) {
      setError(stripeError.message)
      setLoading(false)
      return
    }

    // Confirm with backend
    try {
      await api.post(`/orders/${order.id}/confirm-payment`)
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.detail || 'Payment confirmation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement className="mb-6" />
      {error && (
        <div className="mb-4 p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">{error}</div>
      )}
      <button type="submit" disabled={!stripe || loading}
        className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-base">
        <Lock size={16} />
        {loading ? 'Processing Payment…' : `Pay ₹${order.total_amount?.toFixed(2)}`}
      </button>
    </form>
  )
}

export default function Checkout() {
  const { orderId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [order, setOrder] = useState(location.state?.order || null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(!order)

  useEffect(() => {
    if (!order) {
      api.get(`/orders/my/${orderId}`).then(r => {
        setOrder(r.data)
        setLoading(false)
      })
    }
  }, [orderId])

  if (loading) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full mx-auto" />
    </div>
  )

  if (success) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle size={40} className="text-green-500" />
      </div>
      <h2 className="text-3xl font-display font-bold text-stone-900 mb-2">Order Confirmed!</h2>
      <p className="text-stone-500 mb-8">Your order has been placed and payment received.</p>
      <button onClick={() => navigate('/orders')} className="btn-primary">Track My Order</button>
    </div>
  )

  const clientSecret = order?.payment?.client_secret

  if (!clientSecret) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <p className="text-stone-500">No payment details available.</p>
    </div>
  )

  const appearance = { theme: 'stripe', variables: { colorPrimary: '#f97316' } }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold text-stone-900 mb-2">Payment</h1>
      <p className="text-stone-500 mb-6">Complete your order securely</p>

      <div className="card p-4 mb-6">
        <div className="flex items-center justify-between text-sm">
          <span className="text-stone-500">Order #{order.id}</span>
          <span className="font-bold text-brand-600 text-lg">₹{order.total_amount?.toFixed(2)}</span>
        </div>
        <div className="mt-2 space-y-1">
          {order.items?.map(item => (
            <div key={item.id} className="flex justify-between text-sm text-stone-600">
              <span>{item.item_name} × {item.quantity}</span>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <CreditCard size={20} className="text-brand-500" />
          <h3 className="font-semibold text-stone-800">Payment Details</h3>
        </div>
        <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
          <PaymentForm order={order} onSuccess={() => setSuccess(true)} />
        </Elements>
      </div>
    </div>
  )
}
