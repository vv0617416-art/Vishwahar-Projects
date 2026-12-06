import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { propertyAPI, uploadAPI } from '../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft, Building2, ImagePlus, X, CheckCircle, Upload, ArrowRight } from 'lucide-react'

export default function CreatePropertyPage() {
  const navigate = useNavigate()

  // Step 1 = property form, Step 2 = image upload
  const [step, setStep] = useState(1)
  const [createdPropertyId, setCreatedPropertyId] = useState(null)
  const [createdPropertyTitle, setCreatedPropertyTitle] = useState('')

  const [loading, setLoading] = useState(false)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [selectedImages, setSelectedImages] = useState([]) // { file, preview }
  const fileInputRef = useRef(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    price_per_night: '',
    max_guests: '',
  })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // ── STEP 1: Create property only ──
  const handleCreateProperty = async (e) => {
    e.preventDefault()
    if (!form.title || !form.location || !form.price_per_night || !form.max_guests) {
      toast.error('Please fill all required fields')
      return
    }
    setLoading(true)
    try {
      const res = await propertyAPI.create({
        ...form,
        price_per_night: parseFloat(form.price_per_night),
        max_guests: parseInt(form.max_guests),
      })
      const propertyId = res.data.property?.id
      setCreatedPropertyId(propertyId)
      setCreatedPropertyTitle(form.title)
      toast.success('Property created! Now add images.')
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create property')
    } finally {
      setLoading(false)
    }
  }

  // ── STEP 2: Manual image select ──
  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files)
    const validFiles = files.filter((file) => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image`)
        return false
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 5MB limit`)
        return false
      }
      return true
    })
    const newImages = validFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }))
    setSelectedImages((prev) => [...prev, ...newImages])
    e.target.value = ''
  }

  const removeImage = (index) => {
    setSelectedImages((prev) => {
      URL.revokeObjectURL(prev[index].preview)
      return prev.filter((_, i) => i !== index)
    })
  }

  // ── STEP 2: Manual upload button click ──
  const handleUploadImages = async () => {
    if (selectedImages.length === 0) {
      toast.error('Please select at least one image')
      return
    }
    setUploadingImages(true)
    let uploadedCount = 0
    for (const img of selectedImages) {
      try {
        const formData = new FormData()
        formData.append('image', img.file)
        await uploadAPI.propertyImage(createdPropertyId, formData)
        uploadedCount++
      } catch {
        toast.error(`Failed to upload: ${img.file.name}`)
      }
    }
    setUploadingImages(false)
    if (uploadedCount > 0) {
      toast.success(`${uploadedCount} image(s) uploaded successfully!`)
      navigate('/dashboard/host')
    }
  }

  const handleSkipImages = () => {
    navigate('/dashboard/host')
  }

  // ────────────────────────────────
  return (
    <div className="min-h-screen py-10">
      <div className="page-container max-w-2xl">

        {/* Back link */}
        <Link
          to="/dashboard/host"
          className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-700 text-sm mb-8 transition-colors"
        >
          <ArrowLeft size={15} /> Back to dashboard
        </Link>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          <div className={`flex items-center gap-2 text-sm font-medium ${step === 1 ? 'text-sand-600' : 'text-green-600'}`}>
            {step > 1 ? <CheckCircle size={18} /> : <span className="w-6 h-6 rounded-full bg-sand-500 text-white text-xs flex items-center justify-center">1</span>}
            Property Details
          </div>
          <ArrowRight size={14} className="text-stone-300" />
          <div className={`flex items-center gap-2 text-sm font-medium ${step === 2 ? 'text-sand-600' : 'text-stone-400'}`}>
            <span className={`w-6 h-6 rounded-full text-xs flex items-center justify-center ${step === 2 ? 'bg-sand-500 text-white' : 'bg-stone-200 text-stone-500'}`}>2</span>
            Upload Images
          </div>
        </div>

        {/* ══ STEP 1: Property Form ══ */}
        {step === 1 && (
          <>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-sand-100 rounded-xl flex items-center justify-center">
                <Building2 size={22} className="text-sand-600" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-medium text-stone-800">List your property</h1>
                <p className="text-stone-500 text-sm">Share your space with travelers</p>
              </div>
            </div>

            <form onSubmit={handleCreateProperty} className="space-y-6 bg-white rounded-2xl border border-sand-100 p-7">
              <div>
                <label className="label">Property Title *</label>
                <input name="title" value={form.title} onChange={handleChange}
                  className="input-field" placeholder="e.g. Cozy Beach House in Goa" required />
              </div>

              <div>
                <label className="label">Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange}
                  className="input-field min-h-[120px] resize-none"
                  placeholder="Describe your property, amenities, nearby attractions..."
                  required />
              </div>

              <div>
                <label className="label">Location *</label>
                <input name="location" value={form.location} onChange={handleChange}
                  className="input-field" placeholder="e.g. North Goa, Goa" required />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="label">Price per Night (₹) *</label>
                  <input name="price_per_night" type="number" min="1" value={form.price_per_night}
                    onChange={handleChange} className="input-field" placeholder="e.g. 3500" required />
                </div>
                <div>
                  <label className="label">Max Guests *</label>
                  <input name="max_guests" type="number" min="1" max="50" value={form.max_guests}
                    onChange={handleChange} className="input-field" placeholder="e.g. 4" required />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button type="submit" disabled={loading}
                  className="btn-primary flex-1 py-3.5 flex items-center justify-center gap-2">
                  {loading
                    ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <><span>Next: Add Images</span><ArrowRight size={16} /></>
                  }
                </button>
                <Link to="/dashboard/host" className="btn-outline px-6 py-3.5 text-center">Cancel</Link>
              </div>
            </form>
          </>
        )}

        {/* ══ STEP 2: Image Upload ══ */}
        {step === 2 && (
          <>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-sand-100 rounded-xl flex items-center justify-center">
                <ImagePlus size={22} className="text-sand-600" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-medium text-stone-800">Add Photos</h1>
                <p className="text-stone-500 text-sm">"{createdPropertyTitle}" created successfully ✓</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-sand-100 p-7 space-y-5">
              <div>
                <p className="text-sm text-stone-500 mb-1">Upload up to 10 images · Max 5MB each · JPG, PNG, WEBP</p>
              </div>

              {/* Drop zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-sand-200 rounded-xl p-8 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-sand-400 hover:bg-sand-50 transition-colors"
              >
                <ImagePlus size={32} className="text-sand-400" />
                <p className="text-sm text-stone-500 font-medium">Click to select images</p>
                <p className="text-xs text-stone-400">You can select multiple images at once</p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageSelect}
                className="hidden"
              />

              {/* Previews */}
              {selectedImages.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {selectedImages.map((img, index) => (
                    <div key={index} className="relative group rounded-xl overflow-hidden border border-sand-100 aspect-square">
                      <img src={img.preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1.5 right-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={14} />
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-[10px] px-2 py-1 truncate">
                        {img.file.name}
                      </div>
                    </div>
                  ))}

                  {selectedImages.length < 10 && (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-sand-200 rounded-xl aspect-square flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-sand-400 hover:bg-sand-50 transition-colors"
                    >
                      <ImagePlus size={20} className="text-sand-400" />
                      <span className="text-xs text-stone-400">Add more</span>
                    </div>
                  )}
                </div>
              )}

              {selectedImages.length > 0 && (
                <p className="text-xs text-stone-400">{selectedImages.length} image(s) selected</p>
              )}

              {/* Upload progress */}
              {uploadingImages && (
                <div className="flex items-center gap-2 text-sm text-sand-600 bg-sand-50 rounded-lg px-4 py-3">
                  <Upload size={16} className="animate-bounce" />
                  Uploading images, please wait...
                </div>
              )}

              {/* Action buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  onClick={handleUploadImages}
                  disabled={uploadingImages || selectedImages.length === 0}
                  className="btn-primary flex-1 py-3.5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingImages
                    ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <><Upload size={16} /><span>Upload Images</span></>
                  }
                </button>
                <button
                  onClick={handleSkipImages}
                  disabled={uploadingImages}
                  className="btn-outline px-6 py-3.5"
                >
                  Skip for now
                </button>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  )
}
