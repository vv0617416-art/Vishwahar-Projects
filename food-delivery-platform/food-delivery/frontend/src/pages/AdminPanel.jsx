import { useState, useEffect } from 'react'
import api from '../api/axios'
import { Users, Store, Shield, ToggleLeft, ToggleRight } from 'lucide-react'

export default function AdminPanel() {
  const [users, setUsers] = useState([])
  const [restaurants, setRestaurants] = useState([])
  const [tab, setTab] = useState('users')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/admin/users'), api.get('/admin/restaurants')]).then(([u, r]) => {
      setUsers(u.data)
      setRestaurants(r.data)
      setLoading(false)
    })
  }, [])

  const toggleUser = async (id) => {
    const res = await api.put(`/admin/users/${id}/toggle`)
    setUsers(users.map(u => u.id === id ? res.data : u))
  }

  const toggleRestaurant = async (id) => {
    const res = await api.put(`/admin/restaurants/${id}/toggle`)
    setRestaurants(restaurants.map(r => r.id === id ? res.data : r))
  }

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-20 text-center"><div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full mx-auto" /></div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center">
          <Shield size={20} className="text-white" />
        </div>
        <h1 className="text-3xl font-display font-bold text-stone-900">Admin Panel</h1>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-5 text-center">
          <p className="text-3xl font-display font-bold text-stone-900">{users.length}</p>
          <p className="text-stone-500 text-sm mt-1">Total Users</p>
        </div>
        <div className="card p-5 text-center">
          <p className="text-3xl font-display font-bold text-stone-900">{restaurants.length}</p>
          <p className="text-stone-500 text-sm mt-1">Restaurants</p>
        </div>
        <div className="card p-5 text-center">
          <p className="text-3xl font-display font-bold text-stone-900">{users.filter(u => u.is_active).length}</p>
          <p className="text-stone-500 text-sm mt-1">Active Users</p>
        </div>
      </div>

      <div className="flex gap-1 mb-6 bg-stone-100 p-1 rounded-xl w-fit">
        {['users', 'restaurants'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              tab === t ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                <th className="text-left p-4 text-sm font-semibold text-stone-600">User</th>
                <th className="text-left p-4 text-sm font-semibold text-stone-600">Role</th>
                <th className="text-left p-4 text-sm font-semibold text-stone-600">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} className="border-b border-stone-50 last:border-0 hover:bg-stone-50 transition-colors">
                  <td className="p-4">
                    <p className="font-medium text-stone-900">{user.full_name}</p>
                    <p className="text-stone-400 text-xs">{user.email}</p>
                  </td>
                  <td className="p-4">
                    <span className={`badge text-xs ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : user.role === 'restaurant_owner' ? 'bg-blue-100 text-blue-700' : 'bg-stone-100 text-stone-600'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`badge text-xs ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {user.is_active ? 'Active' : 'Blocked'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => toggleUser(user.id)}
                      className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${user.is_active ? 'text-red-500 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}>
                      {user.is_active ? 'Block' : 'Unblock'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'restaurants' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                <th className="text-left p-4 text-sm font-semibold text-stone-600">Restaurant</th>
                <th className="text-left p-4 text-sm font-semibold text-stone-600">Cuisine</th>
                <th className="text-left p-4 text-sm font-semibold text-stone-600">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map(r => (
                <tr key={r.id} className="border-b border-stone-50 last:border-0 hover:bg-stone-50 transition-colors">
                  <td className="p-4 font-medium text-stone-900">{r.name}</td>
                  <td className="p-4 text-stone-500 text-sm">{r.cuisine_type || '—'}</td>
                  <td className="p-4">
                    <span className={`badge text-xs ${r.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {r.is_active ? 'Active' : 'Blocked'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => toggleRestaurant(r.id)}
                      className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${r.is_active ? 'text-red-500 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}>
                      {r.is_active ? 'Block' : 'Unblock'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
