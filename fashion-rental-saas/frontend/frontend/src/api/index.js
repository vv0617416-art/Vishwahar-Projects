import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);

// Products
export const getProducts = (params) => api.get('/products/', { params });
export const getProduct = (id) => api.get(`/products/${id}`);
export const createProduct = (data) => api.post('/products/', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const uploadProductImage = (formData) =>
  api.post('/products/upload-image', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

// Rentals
export const createRental = (data) => api.post('/rentals/create', data);
export const myRentals = () => api.get('/rentals/my-rentals');
export const returnRental = (id) => api.patch(`/rentals/return/${id}`);

// Subscriptions
export const createSubscription = (data) => api.post('/subscriptions/create', data);
export const mySubscription = () => api.get('/subscriptions/me');

// Stylists
export const getStylists = () => api.get('/stylists/');
export const createStylist = (data) => api.post('/stylists/create', data);
export const addAvailability = (stylistId, data) => api.post(`/stylists/${stylistId}/availability`, data);

// Consultations
export const bookConsultation = (data) => api.post('/consultations/book', data);
export const myBookings = () => api.get('/consultations/my-bookings');

// Payments
export const createCheckout = () => api.post('/payments/create-checkout');
export const confirmRentalPayment = (id) => api.patch(`/payments/confirm-rental-payment/${id}`);

// Dashboard
export const customerDashboard = () => api.get('/dashboard/customer');
export const stylistDashboard = () => api.get('/dashboard/stylist');
export const adminDashboard = () => api.get('/dashboard/admin');

// Reviews
export const createReview = (data) => api.post('/reviews/create', data);
export const getProductReviews = (id) => api.get(`/reviews/product/${id}`);
export const getProductRating = (id) => api.get(`/reviews/product/${id}/rating`);
export const myReviews = () => api.get('/reviews/my-reviews');
export const deleteReview = (id) => api.delete(`/reviews/${id}`);

// Wishlist
export const addToWishlist = (productId) => api.post(`/wishlist/add/${productId}`);
export const myWishlist = () => api.get('/wishlist/my-wishlist');
export const removeFromWishlist = (productId) => api.delete(`/wishlist/remove/${productId}`);

export default api;
