import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { MapPin, ChefHat, Search, Star } from 'lucide-react'

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/restaurants').then(r => {
      setRestaurants(r.data)
      setLoading(false)
    })
  }, [])

  const filtered = restaurants.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.cuisine_type?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold text-stone-900 mb-2">Restaurants</h1>
        <p className="text-stone-500">Discover amazing food near you</p>
      </div>

      <div className="relative mb-8">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          className="input pl-11 max-w-md"
          placeholder="Search restaurants or cuisine…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card h-52 animate-pulse bg-stone-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <ChefHat size={48} className="mx-auto text-stone-300 mb-4" />
          <p className="text-stone-500 text-lg">No restaurants found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(r => (
            <Link key={r.id} to={`/restaurants/${r.id}`} className="card hover:shadow-md transition-all duration-200 hover:-translate-y-1 group">
              <div className="h-36 bg-gradient-to-br from-brand-400 to-orange-500 flex items-center justify-center">
                <ChefHat size={40} className="text-white/80" />
              </div>
              <div className="p-5">
                <h3 className="font-display font-bold text-lg text-stone-900 group-hover:text-brand-600 transition-colors">
                  {r.name}
                </h3>
                {r.cuisine_type && (
                  <span className="badge bg-brand-50 text-brand-700 mt-1">{r.cuisine_type}</span>
                )}
                {r.description && (
                  <p className="text-stone-500 text-sm mt-2 line-clamp-2">{r.description}</p>
                )}
                {r.address && (
                  <div className="flex items-center gap-1.5 mt-3 text-stone-400 text-xs">
                    <MapPin size={12} />
                    <span className="truncate">{r.address}</span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
