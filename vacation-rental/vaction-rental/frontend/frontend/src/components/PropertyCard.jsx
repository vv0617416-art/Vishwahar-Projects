import { Link } from 'react-router-dom'
import { MapPin, Users, Star, IndianRupee } from 'lucide-react'

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1416331108676-a22ccb276e35?w=600&auto=format&fit=crop',
]

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function PropertyCard({ property, index = 0 }) {
  // FIX: Use actual uploaded image if available, else fallback placeholder
  let img = PLACEHOLDER_IMAGES[index % PLACEHOLDER_IMAGES.length]
  if (property.images && property.images.length > 0) {
    const first = property.images[0]
    img = first.startsWith('http') ? first : `${API_BASE}/${first}`
  }

  // FIX: Use actual rating from backend instead of hardcoded 4.8
  const rating = property.average_rating || 0
  const totalReviews = property.total_reviews || 0

  return (
    <Link to={`/properties/${property.id}`} className="card group block">
      {/* Image */}
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={img}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3">
          <span className="badge-green text-xs font-semibold">Available</span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display text-xl font-medium text-stone-800 leading-tight line-clamp-1 group-hover:text-sand-700 transition-colors">
            {property.title}
          </h3>
          {rating > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              <Star size={13} className="text-amber-400 fill-amber-400" />
              <span className="text-xs text-stone-500 font-medium">{rating}</span>
              {totalReviews > 0 && <span className="text-xs text-stone-300">({totalReviews})</span>}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 text-stone-400 mb-3">
          <MapPin size={13} />
          <span className="text-xs truncate">{property.location}</span>
        </div>

        <p className="text-xs text-stone-500 line-clamp-2 mb-4 leading-relaxed">
          {property.description}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-sand-100">
          <div className="flex items-center gap-1 text-stone-400">
            <Users size={13} />
            <span className="text-xs">{property.max_guests} guests</span>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-0.5 justify-end">
              <IndianRupee size={14} className="text-sand-600" />
              <span className="font-display text-xl font-semibold text-stone-800">{property.price_per_night.toLocaleString()}</span>
            </div>
            <span className="text-xs text-stone-400">per night</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
