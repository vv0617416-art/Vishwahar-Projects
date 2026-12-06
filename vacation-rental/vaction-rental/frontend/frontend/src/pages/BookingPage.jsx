import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom'
import { propertyAPI, bookingAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { MapPin, Calendar, Users, IndianRupee, CreditCard, CheckCircle, ArrowLeft, Shield, Minus, Plus } from 'lucide-react'
import { differenceInDays, format } from 'date-fns'

export default function BookingPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [success, setSuccess] = useState(false)
  const [bookingResult, setBookingResult] = useState(null)
  const [guestCount, setGuestCount] = useState(1)

  const checkIn = searchParams.get('check_in')
  const checkOut = searchParams.get('check_out')

  useEffect(() => {
    propertyAPI.getOne(id)
      .then((res) => setProperty(res.data))
      .catch(() => navigate('/properties'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-sand-400 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!property || !checkIn || !checkOut) {
    navigate('/properties')
    return null
  }

  const checkInDate = new Date(checkIn)
  const checkOutDate = new Date(checkOut)
  const nights = differenceInDays(checkOutDate, checkInDate)
  const subtotal = nights * property.price_per_night
  const taxes = Math.round(subtotal * 0.12)
  const total = subtotal + taxes

  const handleConfirmBooking = async () => {
    setBooking(true)
    try {
      const res = await bookingAPI.create({
        property_id: parseInt(id),
        check_in_date: checkIn,
        check_out_date: checkOut,
        guest_count: guestCount,
      })
      setBookingResult(res.data)
      setSuccess(true)
      toast.success('Booking confirmed!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Booking failed. Please try again.')
    } finally {
      setBooking(false)
    }
  }

  if (success) return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-emerald-500" />
        </div>
        <h1 className="font-display text-4xl font-medium text-stone-800 mb-3">Booking Confirmed!</h1>
        <p className="text-stone-500 text-sm mb-2">You'll receive a confirmation email shortly.</p>
        <div className="bg-white rounded-2xl border border-sand-100 p-6 mt-6 text-left space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Booking ID</span>
            <span className="font-mono font-medium text-stone-700">#{bookingResult?.booking_id}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Property</span>
            <span className="font-medium text-stone-700 text-right max-w-[200px]">{property.title}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Check-in</span>
            <span className="font-medium text-stone-700">{format(checkInDate, 'dd MMM yyyy')}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Check-out</span>
            <span className="font-medium text-stone-700">{format(checkOutDate, 'dd MMM yyyy')}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Guests</span>
            <span className="font-medium text-stone-700">{guestCount}</span>
          </div>
          <div className="flex justify-between text-sm pt-2 border-t border-sand-100">
            <span className="font-medium text-stone-700">Total Paid</span>
            <span className="font-semibold text-sand-700">₹{bookingResult?.total_amount?.toLocaleString()}</span>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Link to="/dashboard/guest" className="btn-primary flex-1 text-center">View My Trips</Link>
          <Link to="/properties" className="btn-outline flex-1 text-center">Explore More</Link>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen py-10">
      <div className="page-container max-w-4xl">
        <Link to={`/properties/${id}`} className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-700 text-sm mb-8 transition-colors">
          <ArrowLeft size={15} /> Back to property
        </Link>

        <h1 className="font-display text-4xl font-medium text-stone-800 mb-8">Confirm your booking</h1>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Left - Details */}
          <div className="md:col-span-3 space-y-6">
            {/* Property Summary */}
            <div className="bg-white rounded-2xl border border-sand-100 p-5 flex gap-4">
              {property.images && property.images.length > 0 ? (
                <img
                  src={`http://localhost:8000/${property.images[0]}`}
                  alt=""
                  className="w-24 h-24 rounded-xl object-cover shrink-0"
                />
              ) : (
                <img
                  src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=200&auto=format&fit=crop"
                  alt=""
                  className="w-24 h-24 rounded-xl object-cover shrink-0"
                />
              )}
              <div>
                <p className="text-xs text-stone-400 mb-1">You're booking</p>
                <h3 className="font-display text-xl font-medium text-stone-800 mb-1">{property.title}</h3>
                <span className="flex items-center gap-1 text-stone-400 text-xs"><MapPin size={12} />{property.location}</span>
              </div>
            </div>

            {/* Trip Details */}
            <div className="bg-white rounded-2xl border border-sand-100 p-5">
              <h2 className="font-display text-xl font-medium text-stone-800 mb-4">Trip details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-sand-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-sand-600 text-xs mb-2">
                    <Calendar size={13} /> CHECK-IN
                  </div>
                  <p className="font-medium text-stone-800">{format(checkInDate, 'EEE, dd MMM yyyy')}</p>
                </div>
                <div className="bg-sand-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-sand-600 text-xs mb-2">
                    <Calendar size={13} /> CHECK-OUT
                  </div>
                  <p className="font-medium text-stone-800">{format(checkOutDate, 'EEE, dd MMM yyyy')}</p>
                </div>
              </div>

              {/* Guest Count */}
              <div className="mt-4">
                <label className="label flex items-center gap-1.5 mb-2">
                  <Users size={13} /> Guests
                </label>
                <div className="flex items-center gap-3 bg-sand-50 rounded-xl p-3 w-fit">
                  <button
                    onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                    className="w-8 h-8 rounded-full border border-sand-200 flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-medium text-stone-800 w-6 text-center">{guestCount}</span>
                  <button
                    onClick={() => setGuestCount(Math.min(property.max_guests, guestCount + 1))}
                    className="w-8 h-8 rounded-full border border-sand-200 flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                  <span className="text-stone-400 text-xs ml-1">max {property.max_guests}</span>
                </div>
              </div>
            </div>

            {/* Guest Info */}
            <div className="bg-white rounded-2xl border border-sand-100 p-5">
              <h2 className="font-display text-xl font-medium text-stone-800 mb-4">Your details</h2>
              <div className="bg-sand-50 rounded-xl p-4">
                <p className="text-xs text-stone-400 mb-1">Booking as</p>
                <p className="font-medium text-stone-700">{user?.email}</p>
                <span className="badge-blue text-xs mt-2">Guest Account</span>
              </div>
            </div>

            {/* Payment */}
            <div className="bg-white rounded-2xl border border-sand-100 p-5">
              <h2 className="font-display text-xl font-medium text-stone-800 mb-4 flex items-center gap-2">
                <CreditCard size={18} className="text-sand-500" /> Payment
              </h2>
              <div className="bg-sand-50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-10 h-6 bg-stone-800 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-mono font-bold">S</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-700">Stripe Secure Payment</p>
                  <p className="text-xs text-stone-400">Your payment is processed securely via Stripe</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Price Summary */}
          <div className="md:col-span-2">
            <div className="sticky top-24 bg-white rounded-2xl border border-sand-200 shadow-lg overflow-hidden">
              <div className="bg-stone-900 p-5 text-white">
                <p className="text-stone-400 text-xs mb-1">Price summary</p>
                <div className="flex items-baseline gap-1">
                  <IndianRupee size={16} />
                  <span className="font-display text-3xl font-medium">{total.toLocaleString()}</span>
                </div>
                <p className="text-stone-400 text-xs mt-1">Total including taxes</p>
              </div>

              <div className="p-5 space-y-3 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>₹{property.price_per_night.toLocaleString()} × {nights} nights</span>
                  <span>₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Taxes & fees (12%)</span>
                  <span>₹{taxes.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-semibold text-stone-800 pt-3 border-t border-sand-100 text-base">
                  <span>Total</span>
                  <span>₹{total.toLocaleString()}</span>
                </div>

                <button
                  onClick={handleConfirmBooking}
                  disabled={booking}
                  className="btn-primary w-full py-3.5 mt-2 flex items-center justify-center gap-2 text-base"
                >
                  {booking ? (
                    <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</>
                  ) : (
                    <><CreditCard size={18} /> Confirm & Pay</>
                  )}
                </button>

                <div className="flex items-center gap-2 text-xs text-stone-400 justify-center mt-2">
                  <Shield size={12} /> 256-bit SSL encrypted payment
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
