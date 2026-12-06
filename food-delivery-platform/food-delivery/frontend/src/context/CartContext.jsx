import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState({ items: [], total: 0 })
  const [loading, setLoading] = useState(false)

  const fetchCart = async () => {
    if (!user || user.role !== 'customer') return
    try {
      const res = await api.get('/cart')
      setCart(res.data)
    } catch {}
  }

  useEffect(() => { fetchCart() }, [user])

  const addItem = async (menu_item_id, quantity = 1) => {
    await api.post('/cart/items', { menu_item_id, quantity })
    fetchCart()
  }

  const updateItem = async (item_id, quantity) => {
    await api.put(`/cart/items/${item_id}`, { menu_item_id: 0, quantity })
    fetchCart()
  }

  const removeItem = async (item_id) => {
    await api.delete(`/cart/items/${item_id}`)
    fetchCart()
  }

  const clearCart = async () => {
    await api.delete('/cart')
    setCart({ items: [], total: 0 })
  }

  const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) || 0

  return (
    <CartContext.Provider value={{ cart, addItem, updateItem, removeItem, clearCart, fetchCart, itemCount }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
