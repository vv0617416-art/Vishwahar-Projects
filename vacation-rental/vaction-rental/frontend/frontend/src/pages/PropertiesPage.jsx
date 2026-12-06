import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { propertyAPI } from '../services/api'
import PropertyCard from '../components/PropertyCard'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { Search, SlidersHorizontal, MapPin, X, ChevronLeft, ChevronRight, Users, IndianRupee } from 'lucide-react'

export default function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [properties, setProperties] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const limit = 9

  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    min_price: '',
    max_price: '',
    guests: '',
    check_in: null,
    check_out: null,
  })

  const fetchProperties = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit }
      if (filters.location) params.location = filters.location
      if (filters.min_price) params.min_price = filters.min_price
      if (filters.max_price) params.max_price = filters.max_price
      if (filters.guests) params.guests = filters.guests
      if (filters.check_in) params.check_in = filters.check_in.toISOString().split('T')[0]
      if (filters.check_out) params.check_out = filters.check_out.toISOString().split('T')[0]

      const res = await propertyAPI.getAll(params)
      setProperties(res.data.properties || [])
      setTotal(res.data.total || 0)
    } catch {
      setProperties([])
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => { fetchProperties() }, [fetchProperties])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    fetchProperties()
  }

  const clearFilters = () => {
    setFilters({ location: '', min_price: '', max_price: '', guests: '', check_in: null, check_out: null })
    setPage(1)
  }

  const totalPages = Math.ceil(total / limit)
  const hasActiveFilters = filters.location || filters.min_price || filters.max_price || filters.guests || filters.check_in

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-sand-100 sticky top-16 z-40">
        <div className="page-container py-4">
          <form onSubmit={handleSearch} className="flex gap-3 flex-wrap items-center">
            <div className="flex-1 min-w-[200px] relative">
              <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
              <input
                type="text"
                placeholder="Search by location..."
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                className="input-field pl-9 py-2.5 text-sm"
              />
            </div>
            <button type="submit" className="btn-primary py-2.5 text-sm flex items-center gap-2">
              <Search size={15} /> Search
            </button>
            <button type="button" onClick={() => setShowFilters(!showFilters)}
              className={`btn-outline py-2.5 text-sm flex items-center gap-2 ${showFilters ? 'bg-sand-50' : ''}`}>
              <SlidersHorizontal size={15} />
              Filters
              {hasActiveFilters && <span className="w-2 h-2 bg-sand-500 rounded-full" />}
            </button>
            {hasActiveFilters && (
              <button type="button" onClick={clearFilters} className="text-xs text-stone-400 hover:text-red-500 flex items-center gap-1 transition-colors">
                <X size={13} /> Clear
              </button>
            )}
          </form>

          {/* Extended Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-sand-100 grid sm:grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in">
              <div>
                <label className="label">Min Price (₹)</label>
                <div className="relative">
                  <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
                  <input type="number" placeholder="0" value={filters.min_price}
                    onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
                    className="input-field pl-8 py-2.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="label">Max Price (₹)</label>
                <div className="relative">
                  <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
                  <input type="number" placeholder="Any" value={filters.max_price}
                    onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
                    className="input-field pl-8 py-2.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="label">Guests</label>
                <div className="relative">
                  <Users size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
                  <input type="number" placeholder="Any" min="1" value={filters.guests}
                    onChange={(e) => setFilters({ ...filters, guests: e.target.value })}
                    className="input-field pl-8 py-2.5 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Check-in</label>
                  <DatePicker
                    selected={filters.check_in}
                    onChange={(d) => setFilters({ ...filters, check_in: d })}
                    minDate={new Date()}
                    placeholderText="From"
                    className="input-field py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="label">Check-out</label>
                  <DatePicker
                    selected={filters.check_out}
                    onChange={(d) => setFilters({ ...filters, check_out: d })}
                    minDate={filters.check_in || new Date()}
                    placeholderText="To"
                    className="input-field py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="page-container py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl text-stone-700">
            {loading ? 'Searching...' : `${total} ${total === 1 ? 'property' : 'properties'} found`}
            {filters.location && <span className="text-sand-600"> in {filters.location}</span>}
          </h2>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="bg-sand-100 aspect-[4/3]" />
                <div className="p-4 space-y-3">
                  <div className="h-5 bg-sand-100 rounded w-3/4" />
                  <div className="h-3 bg-sand-100 rounded w-1/2" />
                  <div className="h-3 bg-sand-100 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-sand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search size={24} className="text-sand-300" />
            </div>
            <h3 className="font-display text-2xl text-stone-600 mb-2">No properties found</h3>
            <p className="text-stone-400 text-sm">Try adjusting your filters or search a different location.</p>
            <button onClick={clearFilters} className="btn-primary mt-6">Clear Filters</button>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}
                  className="p-2 rounded-lg border border-sand-200 disabled:opacity-40 hover:bg-sand-50 transition-colors">
                  <ChevronLeft size={16} />
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button key={i + 1} onClick={() => setPage(i + 1)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${page === i + 1 ? 'bg-sand-600 text-white' : 'border border-sand-200 hover:bg-sand-50'}`}>
                    {i + 1}
                  </button>
                ))}
                <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}
                  className="p-2 rounded-lg border border-sand-200 disabled:opacity-40 hover:bg-sand-50 transition-colors">
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
