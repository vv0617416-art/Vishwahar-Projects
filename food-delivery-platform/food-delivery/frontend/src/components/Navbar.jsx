import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { ShoppingCart, User, LogOut, ChefHat, LayoutDashboard } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-stone-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <ChefHat size={18} className="text-white" />
          </div>
          <span className="font-display font-bold text-xl text-stone-900">FoodDash</span>
        </Link>

        <div className="flex items-center gap-2">
          {!user ? (
            <>
              <Link to="/login" className="btn-secondary text-sm">Login</Link>
              <Link to="/register" className="btn-primary text-sm">Sign Up</Link>
            </>
          ) : (
            <>
              {user.role === 'customer' && (
                <>
                  <Link to="/restaurants" className="text-stone-600 hover:text-brand-500 text-sm font-medium px-3 py-2 rounded-lg hover:bg-brand-50 transition-colors">
                    Restaurants
                  </Link>
                  <Link to="/orders" className="text-stone-600 hover:text-brand-500 text-sm font-medium px-3 py-2 rounded-lg hover:bg-brand-50 transition-colors">
                    My Orders
                  </Link>
                  <Link to="/cart" className="relative p-2.5 rounded-xl hover:bg-brand-50 transition-colors">
                    <ShoppingCart size={20} className="text-stone-700" />
                    {itemCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                        {itemCount}
                      </span>
                    )}
                  </Link>
                </>
              )}
              {user.role === 'restaurant_owner' && (
                <Link to="/dashboard" className="flex items-center gap-1.5 text-stone-600 hover:text-brand-500 text-sm font-medium px-3 py-2 rounded-lg hover:bg-brand-50 transition-colors">
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className="flex items-center gap-1.5 text-stone-600 hover:text-brand-500 text-sm font-medium px-3 py-2 rounded-lg hover:bg-brand-50 transition-colors">
                  <LayoutDashboard size={16} /> Admin
                </Link>
              )}
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 rounded-xl">
                <User size={14} className="text-stone-500" />
                <span className="text-sm text-stone-700 font-medium">{user.full_name?.split(' ')[0]}</span>
              </div>
              <button onClick={handleLogout} className="p-2.5 rounded-xl hover:bg-red-50 transition-colors">
                <LogOut size={18} className="text-stone-500 hover:text-red-500" />
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
