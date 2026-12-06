import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { propertyAPI, reviewAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { MapPin, Users, Star, IndianRupee, Calendar, ArrowRight, ChevronLeft, MessageSquare } from 'lucide-react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { differenceInDays } from 'date-fns'

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=600&auto=format&fit=crop',
]

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function PropertyDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [property, setProperty] = useState(null)
  const [reviews, setReviews] = useState(null)
  const [loading, setLoading] = useState(true)
  const [checkIn, setCheckIn] = useState(null)
  const [checkOut, setCheckOut] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const [propRes, revRes] = await Promise.all([
          propertyAPI.getOne(id),
          reviewAPI.getByProperty(id),
        ])
        setProperty(propRes.data)
        setReviews(revRes.data)
      } catch {
        navigate('/properties')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-sand-400 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!property) return null

  // FIX: Use actual uploaded images from backend, fallback to placeholder
  const rawImages = property.images && property.images.length > 0
    ? property.images.map(img => img.startsWith('http') ? img : `${API_BASE}/${img}`)
    : FALLBACK_IMAGES
  const displayImages = rawImages.length >= 3 ? rawImages.slice(0, 3) : [
    rawImages[0] || FALLBACK_IMAGES[0],
    rawImages[1] || FALLBACK_IMAGES[1],
    rawImages[2] || FALLBACK_IMAGES[2],
  ]

  const nights = checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0
  const total = nights * property.price_per_night

  const handleBook = () => {
    if (!user) { navigate('/login'); return }
    if (user?.role !== 'guest') return
    const params = new URLSearchParams()
    if (checkIn) params.set('check_in', checkIn.toISOString().split('T')[0])
    if (checkOut) params.set('check_out', checkOut.toISOString().split('T')[0])
    navigate(`/book/${id}?${params.toString()}`)
  }

  const avgRating = property.average_rating || reviews?.average_rating || 0
  const totalReviews = property.total_reviews || reviews?.total_reviews || 0

  return (
    <div className="min-h-screen pb-20">
      <div className="page-container py-8">
        {/* Back */}
        <Link to="/properties" className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-700 text-sm mb-6 transition-colors">
          <ChevronLeft size={15} /> All Properties
        </Link>

        {/* Image Gallery */}
        <div className="grid grid-cols-3 gap-3 mb-8 rounded-2xl overflow-hidden aspect-[16/7]">
          <div className="col-span-2">
            <img src={displayImages[0]} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-rows-2 gap-3">
            {displayImages.slice(1, 3).map((img, i) => (
              <div key={i} className="overflow-hidden">
                <img src={img} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          {/* Left - Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-3">
                <h1 className="font-display text-4xl font-medium text-stone-800">{property.title}</h1>
                {avgRating > 0 && (
                  <div className="flex items-center gap-1.5 bg-sand-50 px-3 py-2 rounded-xl shrink-0">
                    <Star size={16} className="text-amber-400 fill-amber-400" />
                    <span className="font-medium text-stone-700 text-sm">{avgRating}</span>
                    <span className="text-stone-400 text-xs">({totalReviews})</span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-stone-500 text-sm">
                <span className="flex items-center gap-1.5"><MapPin size={15} className="text-sand-500" />{property.location}</span>
                <span className="flex items-center gap-1.5"><Users size={15} className="text-sand-500" />Up to {property.max_guests} guests</span>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl p-6 border border-sand-100">
              <h2 className="font-display text-2xl font-medium text-stone-800 mb-3">About this place</h2>
              <p className="text-stone-500 leading-relaxed text-sm">{property.description}</p>
            </div>

            {/* Reviews */}
            <div>
              <h2 className="font-display text-2xl font-medium text-stone-800 mb-5 flex items-center gap-2">
                <MessageSquare size={20} className="text-sand-500" />
                Guest Reviews
                {totalReviews > 0 && <span className="text-stone-400 text-base font-body font-normal">({totalReviews})</span>}
              </h2>
              {!reviews || reviews.total_reviews === 0 ? (
                <div className="bg-sand-50 rounded-xl p-6 text-center">
                  <p className="text-stone-400 text-sm">No reviews yet. Be the first to review!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.reviews?.map((r) => (
                    <div key={r.id} className="bg-white rounded-xl p-5 border border-sand-100">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={14} className={`${i < r.rating ? 'text-amber-400 fill-amber-400' : 'text-stone-200 fill-stone-200'}`} />
                          ))}
                        </div>
                        <span className="text-xs text-stone-400">
                          {new Date(r.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-stone-600 text-sm leading-relaxed">{r.comment}</p>
                      {r.guest_email && (
                        <p className="text-xs text-stone-300 mt-2">{r.guest_email}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right - Booking Widget */}
          <div>
            <div className="sticky top-24 bg-white rounded-2xl border border-sand-200 shadow-lg overflow-hidden">
              {/* Price Header */}
              <div className="bg-stone-900 p-5 text-white">
                <div className="flex items-baseline gap-1">
                  <IndianRupee size={18} />
                  <span className="font-display text-4xl font-medium">{property.price_per_night.toLocaleString()}</span>
                  <span className="text-stone-400 text-sm">/ night</span>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="label flex items-center gap-1.5"><Calendar size={13} /> Check-in</label>
                  <DatePicker selected={checkIn} onChange={setCheckIn} minDate={new Date()}
                    placeholderText="Select date" className="input-field text-sm" />
                </div>
                <div>
                  <label className="label flex items-center gap-1.5"><Calendar size={13} /> Check-out</label>
                  <DatePicker selected={checkOut} onChange={setCheckOut} minDate={checkIn || new Date()}
                    placeholderText="Select date" className="input-field text-sm" />
                </div>

                {nights > 0 && (
                  <div className="bg-sand-50 rounded-xl p-4 space-y-2 text-sm">
                    <div className="flex justify-between text-stone-600">
                      <span>₹{property.price_per_night.toLocaleString()} × {nights} nights</span>
                      <span>₹{total.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-medium text-stone-800 pt-2 border-t border-sand-200">
                      <span>Total</span>
                      <span>₹{total.toLocaleString()}</span>
                    </div>
                  </div>
                )}

                {user?.role === 'guest' ? (
                  <button onClick={handleBook} disabled={!checkIn || !checkOut}
                    className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 disabled:opacity-50 disabled:cursor-not-allowed">
                    Reserve Now <ArrowRight size={16} />
                  </button>
                ) : user?.role === 'host' ? (
                  <div className="text-center text-xs text-stone-400 p-3 bg-stone-50 rounded-xl">
                    Hosts cannot book properties
                  </div>
                ) : (
                  <Link to="/login" className="btn-primary w-full flex items-center justify-center gap-2 py-3.5">
                    Sign in to Book <ArrowRight size={16} />
                  </Link>
                )}

                <p className="text-xs text-stone-400 text-center">No charges until you confirm</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
