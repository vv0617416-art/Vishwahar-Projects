import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookConsultation } from '../api';
import { useAuth } from '../context/AuthContext';

export default function BookConsultation() {
  const { stylistId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ booking_date: '', booking_time: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setLoading(true);
    setError('');
    try {
      await bookConsultation({
        stylist_id: parseInt(stylistId),
        booking_date: form.booking_date,
        booking_time: form.booking_time + ':00',
      });
      setMsg('Consultation booked! Check your dashboard.');
    } catch (err) {
      setError(err.response?.data?.detail || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '60px auto', padding: '24px', border: '1px solid #ddd', background: 'white', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ marginBottom: '6px' }}>Book a Session</h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '20px' }}>Stylist #{stylistId}</p>

      {msg && <div style={{ background: '#e0f7e0', border: '1px solid green', padding: '10px', marginBottom: '14px', fontSize: '14px' }}>{msg}</div>}
      {error && <div style={{ background: '#ffe0e0', border: '1px solid red', padding: '10px', marginBottom: '14px', fontSize: '14px', color: 'red' }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Preferred Date</label>
          <input
            type="date"
            value={form.booking_date}
            onChange={e => setForm({ ...form, booking_date: e.target.value })}
            required
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Preferred Time</label>
          <input
            type="time"
            value={form.booking_time}
            onChange={e => setForm({ ...form, booking_time: e.target.value })}
            required
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', boxSizing: 'border-box' }}
          />
        </div>
        <button type="submit" disabled={loading} style={{ width: '100%', background: '#333', color: 'white', padding: '10px', border: 'none', cursor: 'pointer', fontSize: '15px' }}>
          {loading ? 'Booking...' : 'Confirm Booking'}
        </button>
      </form>

      <div style={{ marginTop: '20px', border: '1px solid #ddd', padding: '14px', fontSize: '13px', color: '#666' }}>
        <strong style={{ display: 'block', marginBottom: '8px' }}>What to expect:</strong>
        <ul style={{ paddingLeft: '16px', lineHeight: '1.8' }}>
          <li>Personalized style assessment</li>
          <li>Outfit curation for your occasions</li>
          <li>Exclusive rental recommendations</li>
        </ul>
      </div>
    </div>
  );
}
