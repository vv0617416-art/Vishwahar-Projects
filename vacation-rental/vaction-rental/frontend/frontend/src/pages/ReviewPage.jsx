import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { reviewAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Star, ArrowLeft, SendHorizonal } from 'lucide-react'

export default function ReviewPage() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)

  const LABELS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent']

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating === 0) { toast.error('Please select a rating'); return }
    if (comment.trim().length < 10) { toast.error('Comment must be at least 10 characters'); return }
    setLoading(true)
    try {
      await reviewAPI.create({ booking_id: parseInt(bookingId), rating, comment })
      toast.success('Review submitted! Thank you.')
      navigate('/dashboard/guest')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit review')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-16 px-6">
      <div className="w-full max-w-lg">
        <Link to="/dashboard/guest" className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-700 text-sm mb-8 transition-colors">
          <ArrowLeft size={15} /> Back to trips
        </Link>

        <div className="bg-white rounded-2xl border border-sand-100 shadow-sm p-8">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star size={26} className="text-amber-400 fill-amber-400" />
            </div>
            <h1 className="font-display text-3xl font-medium text-stone-800 mb-2">Leave a Review</h1>
            <p className="text-stone-500 text-sm">Your feedback helps other travelers</p>
            <p className="text-xs text-stone-400 mt-1 font-mono">Booking #{bookingId}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Star Rating */}
            <div className="text-center">
              <label className="label text-center block mb-3">How was your stay?</label>
              <div className="flex justify-center gap-2 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    className="transition-transform hover:scale-110 active:scale-95"
                  >
                    <Star
                      size={36}
                      className={`transition-colors ${star <= (hovered || rating) ? 'text-amber-400 fill-amber-400' : 'text-stone-200 fill-stone-200'}`}
                    />
                  </button>
                ))}
              </div>
              {(hovered || rating) > 0 && (
                <span className="text-sm font-medium text-amber-600 animate-fade-in">
                  {LABELS[hovered || rating]}
                </span>
              )}
            </div>

            {/* Comment */}
            <div>
              <label className="label">Your Review</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="input-field min-h-[130px] resize-none"
                placeholder="Tell others about your experience — the property, the host, the location..."
                required
              />
              <p className="text-xs text-stone-400 mt-1 text-right">{comment.length} / 500</p>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2">
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><SendHorizonal size={16} /> Submit Review</>
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
