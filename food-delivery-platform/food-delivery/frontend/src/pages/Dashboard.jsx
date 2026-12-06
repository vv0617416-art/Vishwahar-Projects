import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { Plus, Edit2, Trash2, Package, ChefHat, ToggleLeft, ToggleRight, Store } from 'lucide-react'

const ORDER_STATUS_OPTIONS = {
  confirmed: ['preparing', 'canceled'],
  preparing: ['out_for_delivery'],
  out_for_delivery: ['delivered'],
}

export default function Dashboard() {
  const { user } = useAuth()
  const [restaurants, setRestaurants] = useState([])
  const [activeRestaurant, setActiveRestaurant] = useState(null)
  const [menu, setMenu] = useState([])
  const [orders, setOrders] = useState([])
  const [tab, setTab] = useState('orders')
  const [showRestaurantForm, setShowRestaurantForm] = useState(false)
  const [showMenuForm, setShowMenuForm] = useState(false)
  const [rForm, setRForm] = useState({ name: '', description: '', address: '', cuisine_type: '' })
  const [mForm, setMForm] = useState({ name: '', description: '', price: '', category: '', is_available: true })
  const [editingItem, setEditingItem] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/restaurants/my/restaurants').then(r => {
      setRestaurants(r.data)
      if (r.data.length > 0) setActiveRestaurant(r.data[0])
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (!activeRestaurant) return
    Promise.all([
      api.get(`/restaurants/${activeRestaurant.id}/menu`),
      api.get(`/orders/restaurant/${activeRestaurant.id}`),
    ]).then(([m, o]) => {
      setMenu(m.data)
      setOrders(o.data)
    })
  }, [activeRestaurant])

  const createRestaurant = async (e) => {
    e.preventDefault()
    const res = await api.post('/restaurants', rForm)
    setRestaurants([...restaurants, res.data])
    setActiveRestaurant(res.data)
    setShowRestaurantForm(false)
    setRForm({ name: '', description: '', address: '', cuisine_type: '' })
  }

  const saveMenuItem = async (e) => {
    e.preventDefault()
    const payload = { ...mForm, price: parseFloat(mForm.price) }
    if (editingItem) {
      const res = await api.put(`/restaurants/${activeRestaurant.id}/menu/${editingItem.id}`, payload)
      setMenu(menu.map(i => i.id === editingItem.id ? res.data : i))
    } else {
      const res = await api.post(`/restaurants/${activeRestaurant.id}/menu`, payload)
      setMenu([...menu, res.data])
    }
    setShowMenuForm(false)
    setEditingItem(null)
    setMForm({ name: '', description: '', price: '', category: '', is_available: true })
  }

  const deleteItem = async (id) => {
    await api.delete(`/restaurants/${activeRestaurant.id}/menu/${id}`)
    setMenu(menu.filter(i => i.id !== id))
  }

  const updateOrderStatus = async (orderId, status) => {
    const res = await api.put(`/orders/${orderId}/status`, { status })
    setOrders(orders.map(o => o.id === orderId ? res.data : o))
  }

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-20 text-center"><div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full mx-auto" /></div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-display font-bold text-stone-900">Dashboard</h1>
        <button onClick={() => setShowRestaurantForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Restaurant
        </button>
      </div>

      {/* Restaurant Selector */}
      {restaurants.length > 0 && (
        <div className="flex gap-3 mb-6 overflow-x-auto pb-1">
          {restaurants.map(r => (
            <button key={r.id} onClick={() => setActiveRestaurant(r)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium whitespace-nowrap transition-all ${
                activeRestaurant?.id === r.id
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-stone-200 text-stone-600 hover:border-stone-300'
              }`}>
              <Store size={14} /> {r.name}
            </button>
          ))}
        </div>
      )}

      {!activeRestaurant ? (
        <div className="text-center py-20">
          <ChefHat size={48} className="mx-auto text-stone-300 mb-4" />
          <p className="text-stone-500">Create your first restaurant to get started</p>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-stone-100 p-1 rounded-xl w-fit">
            {['orders', 'menu'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                  tab === t ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'
                }`}>
                {t === 'orders' ? `Orders (${orders.filter(o => o.payment_status === 'paid' && o.status !== 'delivered').length})` : 'Menu'}
              </button>
            ))}
          </div>

          {/* Orders Tab */}
          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-16 text-stone-400"><Package size={40} className="mx-auto mb-3" /><p>No orders yet</p></div>
              ) : orders.map(order => (
                <div key={order.id} className="card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-stone-900">Order #{order.id}</p>
                      <p className="text-stone-500 text-sm">{new Date(order.created_at).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-brand-600">₹{order.total_amount?.toFixed(2)}</p>
                      <span className={`badge text-xs ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {order.payment_status}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-0.5 mb-3">
                    {order.items?.map(i => (
                      <p key={i.id} className="text-sm text-stone-600">{i.item_name} × {i.quantity}</p>
                    ))}
                  </div>
                  {order.delivery_address && <p className="text-xs text-stone-400 mb-3">📍 {order.delivery_address}</p>}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-stone-500">Status: <strong className="text-stone-800">{order.status}</strong></span>
                    {ORDER_STATUS_OPTIONS[order.status]?.map(s => (
                      <button key={s} onClick={() => updateOrderStatus(order.id, s)}
                        className="btn-primary text-xs px-3 py-1.5">
                        → {s.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Menu Tab */}
          {tab === 'menu' && (
            <div>
              <div className="flex justify-end mb-4">
                <button onClick={() => { setShowMenuForm(true); setEditingItem(null); setMForm({ name: '', description: '', price: '', category: '', is_available: true }) }}
                  className="btn-primary flex items-center gap-2">
                  <Plus size={16} /> Add Item
                </button>
              </div>
              <div className="space-y-3">
                {menu.map(item => (
                  <div key={item.id} className="card p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-stone-900">{item.name}</p>
                      <p className="text-brand-600 text-sm font-medium">₹{item.price?.toFixed(2)}</p>
                      {item.category && <span className="badge bg-stone-100 text-stone-600 text-xs mt-1">{item.category}</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge text-xs ${item.is_available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {item.is_available ? 'Available' : 'Unavailable'}
                      </span>
                      <button onClick={() => { setEditingItem(item); setMForm({ name: item.name, description: item.description || '', price: item.price, category: item.category || '', is_available: item.is_available }); setShowMenuForm(true) }}
                        className="p-2 hover:bg-stone-100 rounded-lg transition-colors">
                        <Edit2 size={15} className="text-stone-500" />
                      </button>
                      <button onClick={() => deleteItem(item.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={15} className="text-red-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Restaurant Form Modal */}
      {showRestaurantForm && (
        <Modal title="Add Restaurant" onClose={() => setShowRestaurantForm(false)}>
          <form onSubmit={createRestaurant} className="space-y-4">
            <input className="input" placeholder="Restaurant Name" value={rForm.name} onChange={e => setRForm({ ...rForm, name: e.target.value })} required />
            <input className="input" placeholder="Cuisine Type" value={rForm.cuisine_type} onChange={e => setRForm({ ...rForm, cuisine_type: e.target.value })} />
            <input className="input" placeholder="Address" value={rForm.address} onChange={e => setRForm({ ...rForm, address: e.target.value })} />
            <textarea className="input resize-none h-20" placeholder="Description" value={rForm.description} onChange={e => setRForm({ ...rForm, description: e.target.value })} />
            <button type="submit" className="btn-primary w-full">Create Restaurant</button>
          </form>
        </Modal>
      )}

      {/* Menu Item Form Modal */}
      {showMenuForm && (
        <Modal title={editingItem ? 'Edit Item' : 'Add Menu Item'} onClose={() => { setShowMenuForm(false); setEditingItem(null) }}>
          <form onSubmit={saveMenuItem} className="space-y-4">
            <input className="input" placeholder="Item Name" value={mForm.name} onChange={e => setMForm({ ...mForm, name: e.target.value })} required />
            <input className="input" placeholder="Category (e.g. Starters)" value={mForm.category} onChange={e => setMForm({ ...mForm, category: e.target.value })} />
            <input type="number" className="input" placeholder="Price (₹)" value={mForm.price} onChange={e => setMForm({ ...mForm, price: e.target.value })} required min="0.01" step="0.01" />
            <textarea className="input resize-none h-16" placeholder="Description" value={mForm.description} onChange={e => setMForm({ ...mForm, description: e.target.value })} />
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={mForm.is_available} onChange={e => setMForm({ ...mForm, is_available: e.target.checked })} className="w-4 h-4 accent-brand-500" />
              <span className="text-sm font-medium text-stone-700">Available for ordering</span>
            </label>
            <button type="submit" className="btn-primary w-full">{editingItem ? 'Update Item' : 'Add Item'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-xl font-display font-bold text-stone-900">{title}</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600 text-2xl leading-none">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}
