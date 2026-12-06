import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { Plus, Minus, ShoppingCart, ChefHat, MapPin, Tag } from 'lucide-react'

export default function RestaurantDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { addItem, cart } = useCart()
  const [restaurant, setRestaurant] = useState(null)
  const [menu, setMenu] = useState([])
  const [loading, setLoading] = useState(true)
  const [addingId, setAddingId] = useState(null)
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    Promise.all([
      api.get(`/restaurants/${id}`),
      api.get(`/restaurants/${id}/menu`),
    ]).then(([r, m]) => {
      setRestaurant(r.data)
      setMenu(m.data)
      setLoading(false)
    })
  }, [id])

  const getCartQty = (itemId) => {
    const ci = cart.items?.find(i => i.menu_item_id === itemId)
    return ci?.quantity || 0
  }

  const handleAdd = async (itemId) => {
    if (!user || user.role !== 'customer') {
      setFeedback('Please login as a customer to add items')
      setTimeout(() => setFeedback(''), 3000)
      return
    }
    setAddingId(itemId)
    try {
      await addItem(itemId, 1)
    } finally {
      setAddingId(null)
    }
  }

  const categories = [...new Set(menu.map(i => i.category || 'Other'))]

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
      <div className="h-48 bg-stone-200 rounded-2xl mb-6" />
      <div className="h-8 bg-stone-200 rounded w-1/2 mb-4" />
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="card overflow-hidden mb-8">
        <div className="h-48 bg-gradient-to-br from-brand-500 to-orange-500 flex items-center justify-center">
          <ChefHat size={60} className="text-white/70" />
        </div>
        <div className="p-6">
          <h1 className="text-3xl font-display font-bold text-stone-900">{restaurant.name}</h1>
          {restaurant.cuisine_type && (
            <span className="badge bg-brand-50 text-brand-700 mt-2">{restaurant.cuisine_type}</span>
          )}
          {restaurant.description && <p className="text-stone-500 mt-2">{restaurant.description}</p>}
          {restaurant.address && (
            <div className="flex items-center gap-1.5 mt-3 text-stone-400 text-sm">
              <MapPin size={14} /> {restaurant.address}
            </div>
          )}
        </div>
      </div>

      {feedback && (
        <div className="mb-4 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">{feedback}</div>
      )}

      {/* Menu */}
      {categories.map(cat => (
        <div key={cat} className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Tag size={16} className="text-brand-500" />
            <h2 className="text-lg font-display font-bold text-stone-800">{cat}</h2>
          </div>
          <div className="space-y-3">
            {menu.filter(i => (i.category || 'Other') === cat).map(item => (
              <div key={item.id} className="card p-4 flex items-center justify-between hover:shadow-md transition-shadow">
                <div className="flex-1">
                  <h3 className="font-semibold text-stone-900">{item.name}</h3>
                  {item.description && <p className="text-stone-500 text-sm mt-0.5 line-clamp-1">{item.description}</p>}
                  <p className="text-brand-600 font-bold mt-1">₹{item.price.toFixed(2)}</p>
                </div>
                <div className="ml-4">
                  {getCartQty(item.id) > 0 ? (
                    <div className="flex items-center gap-2 bg-brand-50 rounded-xl px-3 py-1.5">
                      <span className="text-brand-700 font-semibold text-sm">{getCartQty(item.id)} in cart</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAdd(item.id)}
                      disabled={addingId === item.id}
                      className="flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-50"
                    >
                      <Plus size={16} />
                      {addingId === item.id ? '…' : 'Add'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {menu.length === 0 && (
        <div className="text-center py-16 text-stone-400">
          <ShoppingCart size={40} className="mx-auto mb-3" />
          <p>No menu items available</p>
        </div>
      )}
    </div>
  )
}
