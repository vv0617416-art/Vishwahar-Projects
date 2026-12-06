import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ChefHat, ShoppingBag, Zap, Shield, ArrowRight } from 'lucide-react'

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-500 via-orange-500 to-amber-500 text-white py-24 px-4">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Zap size={14} /> Fast. Fresh. Delivered.
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 leading-tight">
            Food at Your<br />Doorstep
          </h1>
          <p className="text-xl text-white/80 mb-10 max-w-xl mx-auto">
            Order from the best restaurants in your area. Real-time tracking, seamless payments.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            {user ? (
              <Link to={user.role === 'customer' ? '/restaurants' : '/dashboard'}
                className="bg-white text-brand-600 font-semibold px-8 py-3.5 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2">
                Go to App <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="bg-white text-brand-600 font-semibold px-8 py-3.5 rounded-2xl shadow-lg hover:shadow-xl transition-all">
                  Get Started
                </Link>
                <Link to="/login" className="bg-white/20 backdrop-blur-sm text-white font-semibold px-8 py-3.5 rounded-2xl border border-white/30 hover:bg-white/30 transition-all">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-display font-bold text-stone-900 text-center mb-12">Why FoodDash?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: ShoppingBag, title: 'Easy Ordering', desc: 'Browse menus, add to cart, and checkout in seconds with a streamlined experience.', color: 'bg-orange-50 text-orange-500' },
            { icon: Shield, title: 'Secure Payments', desc: 'Powered by Stripe — your payment information is always safe and encrypted.', color: 'bg-blue-50 text-blue-500' },
            { icon: Zap, title: 'Real-time Tracking', desc: 'Track your order from kitchen to doorstep with live status updates.', color: 'bg-green-50 text-green-500' },
          ].map(f => (
            <div key={f.title} className="card p-6 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 ${f.color} rounded-2xl flex items-center justify-center mb-4`}>
                <f.icon size={22} />
              </div>
              <h3 className="font-display font-bold text-lg text-stone-900 mb-2">{f.title}</h3>
              <p className="text-stone-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
