import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProduct, createRental, getProductReviews, getProductRating, createReview, deleteReview, addToWishlist } from '../api';
import { useAuth } from '../context/AuthContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(null);
  const [rentalForm, setRentalForm] = useState({ rental_start_date: '', rental_end_date: '' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProduct(id).then(r => setProduct(r.data));
    getProductReviews(id).then(r => setReviews(r.data));
    getProductRating(id).then(r => setRating(r.data));
  }, [id]);

  const handleRent = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setLoading(true);
    setError('');
    try {
      await createRental({ product_id: parseInt(id), ...rentalForm });
      setMsg('Rental created! Check your dashboard.');
    } catch (err) {
      setError(err.response?.data?.detail || 'Rental failed. Make sure you have an active subscription.');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    try {
      await createReview({ product_id: parseInt(id), ...reviewForm });
      setMsg('Review submitted!');
      const r = await getProductReviews(id);
      setReviews(r.data);
      const rt = await getProductRating(id);
      setRating(rt.data);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      setError(err.response?.data?.detail || 'Review failed');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await deleteReview(reviewId);
      setReviews(prev => prev.filter(r => r.id !== reviewId));
    } catch {}
  };

  const handleWishlist = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      await addToWishlist(id);
      setMsg('Added to wishlist!');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error');
    }
  };

  if (!product) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
        {/* Image */}
        <div style={{ width: '340px', height: '420px', background: '#eee', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {product.image_url ? (
            <img
              src={product.image_url.startsWith('/') ? `http://localhost:8000${product.image_url}` : product.image_url}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <span style={{ color: '#aaa' }}>No Image</span>
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: '260px' }}>
          {product.category && <span style={{ background: '#eee', fontSize: '12px', padding: '3px 10px' }}>{product.category}</span>}
          <h2 style={{ marginTop: '10px', marginBottom: '6px' }}>{product.name}</h2>

          {rating && (
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '6px' }}>
              Rating: {rating.average_rating} / 5 ({rating.total_reviews} reviews)
            </p>
          )}

          <p style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '6px' }}>₹{product.rental_price}/day</p>
          <p style={{ color: '#555', marginBottom: '10px' }}>{product.description}</p>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '16px' }}>
            {product.quantity_available > 0 ? `${product.quantity_available} pieces available` : 'Currently unavailable'}
          </p>

          {msg && <div style={{ background: '#e0f7e0', border: '1px solid green', padding: '10px', marginBottom: '12px', fontSize: '14px' }}>{msg}</div>}
          {error && <div style={{ background: '#ffe0e0', border: '1px solid red', padding: '10px', marginBottom: '12px', fontSize: '14px', color: 'red' }}>{error}</div>}

          {/* Rental Form */}
          <div style={{ border: '1px solid #ddd', padding: '16px', background: 'white', marginBottom: '12px' }}>
            <h3 style={{ marginBottom: '12px', fontSize: '16px' }}>Rent This Item</h3>
            <form onSubmit={handleRent}>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Start Date</label>
                  <input type="date" value={rentalForm.rental_start_date} onChange={e => setRentalForm({ ...rentalForm, rental_start_date: e.target.value })} required style={{ padding: '6px', border: '1px solid #ccc' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>End Date</label>
                  <input type="date" value={rentalForm.rental_end_date} onChange={e => setRentalForm({ ...rentalForm, rental_end_date: e.target.value })} required style={{ padding: '6px', border: '1px solid #ccc' }} />
                </div>
              </div>
              {rentalForm.rental_start_date && rentalForm.rental_end_date && (
                <p style={{ fontSize: '14px', marginBottom: '10px' }}>
                  Total: ₹{((new Date(rentalForm.rental_end_date) - new Date(rentalForm.rental_start_date)) / 86400000 + 1) * product.rental_price}
                </p>
              )}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" disabled={loading || product.quantity_available <= 0} style={{ background: '#333', color: 'white', padding: '8px 20px', border: 'none', cursor: 'pointer' }}>
                  {loading ? 'Booking...' : 'Rent Now'}
                </button>
                <button type="button" onClick={handleWishlist} style={{ background: 'white', border: '1px solid #ccc', padding: '8px 14px', cursor: 'pointer' }}>
                  ♡ Wishlist
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div style={{ marginTop: '40px', borderTop: '1px solid #ddd', paddingTop: '24px' }}>
        <h3 style={{ marginBottom: '20px' }}>Reviews</h3>
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
          {user && (
            <div style={{ border: '1px solid #ddd', padding: '16px', background: 'white', width: '320px' }}>
              <h4 style={{ marginBottom: '12px' }}>Write a Review</h4>
              <form onSubmit={handleReview}>
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Rating</label>
                  <select value={reviewForm.rating} onChange={e => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })} style={{ padding: '6px', border: '1px solid #ccc', width: '100%' }}>
                    {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Comment</label>
                  <textarea value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="Your experience..." style={{ width: '100%', padding: '6px', border: '1px solid #ccc', height: '80px', resize: 'none', boxSizing: 'border-box' }} />
                </div>
                <button type="submit" style={{ background: '#333', color: 'white', padding: '7px 16px', border: 'none', cursor: 'pointer' }}>Submit Review</button>
              </form>
            </div>
          )}

          <div style={{ flex: 1, minWidth: '260px' }}>
            {reviews.length === 0 ? (
              <p style={{ color: '#aaa', fontSize: '14px' }}>No reviews yet.</p>
            ) : (
              reviews.map(r => (
                <div key={r.id} style={{ border: '1px solid #ddd', padding: '12px', marginBottom: '10px', background: 'white' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    {user && <button onClick={() => handleDeleteReview(r.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', fontSize: '16px' }}>×</button>}
                  </div>
                  <p style={{ fontSize: '14px', color: '#555' }}>{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
