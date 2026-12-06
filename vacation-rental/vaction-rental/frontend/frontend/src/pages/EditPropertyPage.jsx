import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { propertyAPI } from '../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft, Edit3 } from 'lucide-react'

export default function EditPropertyPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [form, setForm] = useState({
    title: '', description: '', location: '', price_per_night: '', max_guests: '',
  })

  useEffect(() => {
    propertyAPI.getOne(id)
      .then((res) => {
        const p = res.data
        setForm({ title: p.title, description: p.description, location: p.location, price_per_night: p.price_per_night, max_guests: p.max_guests })
      })
      .catch(() => { toast.error('Property not found'); navigate('/dashboard/host') })
      .finally(() => setFetching(false))
  }, [id])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await propertyAPI.update(id, { ...form, price_per_night: parseFloat(form.price_per_night), max_guests: parseInt(form.max_guests) })
      toast.success('Property updated!')
      navigate('/dashboard/host')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-sand-400 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="min-h-screen py-10">
      <div className="page-container max-w-2xl">
        <Link to="/dashboard/host" className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-700 text-sm mb-8 transition-colors">
          <ArrowLeft size={15} /> Back to dashboard
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-sand-100 rounded-xl flex items-center justify-center">
            <Edit3 size={22} className="text-sand-600" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-medium text-stone-800">Edit Property</h1>
            <p className="text-stone-500 text-sm">Update your listing details</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-2xl border border-sand-100 p-7">
          <div>
            <label className="label">Property Title</label>
            <input name="title" value={form.title} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} className="input-field min-h-[120px] resize-none" required />
          </div>
          <div>
            <label className="label">Location</label>
            <input name="location" value={form.location} onChange={handleChange} className="input-field" required />
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="label">Price per Night (₹)</label>
              <input name="price_per_night" type="number" min="1" value={form.price_per_night} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="label">Max Guests</label>
              <input name="max_guests" type="number" min="1" value={form.max_guests} onChange={handleChange} className="input-field" required />
            </div>
          </div>
          <div className="pt-2 flex gap-3">
            <button type="submit" disabled={loading} className="btn-primary flex-1 py-3.5 flex items-center justify-center gap-2">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Save Changes'}
            </button>
            <Link to="/dashboard/host" className="btn-outline px-6 py-3.5 text-center">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
