import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// AUTH
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
}

// PROPERTIES
export const propertyAPI = {
  getAll: (params) => api.get('/properties/', { params }),
  getOne: (id) => api.get(`/properties/${id}`),
  create: (data) => api.post('/properties/', data),
  update: (id, data) => api.put(`/properties/${id}`, data),
  delete: (id) => api.delete(`/properties/${id}`),
}

// BOOKINGS
export const bookingAPI = {
  create: (data) => api.post('/bookings/create', data),
  checkAvailability: (propertyId, params) => api.get(`/bookings/availability/${propertyId}`, { params }),
  getMyBookings: () => api.get('/bookings/my-bookings'),  // FIX: was /dashboard/guest
  cancel: (bookingId) => api.post(`/bookings/${bookingId}/cancel`),
}

// PAYMENTS
export const paymentAPI = {
  createIntent: (amount) => api.post('/payments/create-intent', null, { params: { amount } }),
  confirm: (id) => api.post('/payments/confirm', null, { params: { payment_intent_id: id } }),
}

// REVIEWS
export const reviewAPI = {
  create: (data) => api.post('/reviews/', data),
  getByProperty: (id) => api.get(`/reviews/property/${id}`),
}

// DASHBOARD
export const dashboardAPI = {
  host: () => api.get('/dashboard/host'),
  guest: () => api.get('/dashboard/guest'),
}

// UPLOAD
export const uploadAPI = {
  propertyImage: (propertyId, formData) => api.post(`/upload/property-image/${propertyId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getPropertyImages: (propertyId) => api.get(`/upload/property-images/${propertyId}`),
  deleteImage: (imageId) => api.delete(`/upload/property-image/${imageId}`),
}

// AVAILABILITY
export const availabilityAPI = {
  get: (propertyId) => api.get(`/availability/${propertyId}`),
  check: (propertyId, checkIn, checkOut) => api.get(`/availability/${propertyId}/check`, { params: { check_in: checkIn, check_out: checkOut } }),
}

// ADMIN
export const adminAPI = {
  stats: () => api.get('/admin/stats'),
  users: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  properties: () => api.get('/admin/properties'),
  deleteProperty: (id) => api.delete(`/admin/properties/${id}`),
  bookings: () => api.get('/admin/bookings'),
  reviews: () => api.get('/admin/reviews'),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
}

export default api
