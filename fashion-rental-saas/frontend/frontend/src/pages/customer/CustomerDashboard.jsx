import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { customerDashboard, myRentals, myBookings, mySubscription, createSubscription, returnRental, myWishlist, removeFromWishlist } from '../../api';

const s = { label: { fontSize: '12px', color: '#888', marginBottom: '2px' }, val: { fontSize: '28px', fontWeight: 'bold', color: '#333' } };

export default function CustomerDashboard() {
  const [stats, setStats] = useState(null);
  const [rentals, setRentals] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [tab, setTab] = useState('overview');
  const [subPlan, setSubPlan] = useState('basic');
  const [subMsg, setSubMsg] = useState('');
  const [subError, setSubError] = useState('');

  const loadAll = async () => {
    try {
      const [st, r, b, sub, w] = await Promise.all([
        customerDashboard(), myRentals(), myBookings(), mySubscription(), myWishlist()
      ]);
      setStats(st.data); setRentals(r.data); setBookings(b.data);
      setSubscription(sub.data); setWishlist(w.data);
    } catch {}
  };

  useEffect(() => { loadAll(); }, []);

  const handleSubscribe = async (plan) => {
    setSubMsg(''); setSubError('');
    try {
      await createSubscription({ plan });
      setSubMsg(`${plan.toUpperCase()} plan activated!`);
      loadAll();
    } catch (err) { setSubError(err.response?.data?.detail || 'Failed'); }
  };

  const handleReturn = async (id) => {
    try { await returnRental(id); loadAll(); } catch {}
  };

  const handleRemoveWishlist = async (productId) => {
    try {
      await removeFromWishlist(productId);
      setWishlist(prev => prev.filter(w => w.product_id !== productId));
    } catch {}
  };

  const tabs = ['overview', 'rentals', 'consultations', 'subscription', 'wishlist'];

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#333', color: 'white', padding: '20px 24px' }}>
        <h2 style={{ margin: 0 }}>Customer Dashboard</h2>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '1px solid #ddd', background: 'white', padding: '0 24px', display: 'flex', gap: '0' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '12px 16px', border: 'none', background: 'none', cursor: 'pointer', borderBottom: tab === t ? '2px solid #333' : '2px solid transparent', fontWeight: tab === t ? 'bold' : 'normal', fontSize: '14px', textTransform: 'capitalize' }}>
            {t}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px' }}>
        {/* Overview */}
        {tab === 'overview' && (
          <div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
              {[
                { label: 'Active Rentals', val: stats?.active_rentals ?? '-' },
                { label: 'Total Rentals', val: stats?.total_rentals ?? '-' },
                { label: 'Upcoming Bookings', val: stats?.upcoming_bookings ?? '-' },
              ].map(c => (
                <div key={c.label} style={{ border: '1px solid #ddd', padding: '16px', background: 'white', minWidth: '160px' }}>
                  <p style={s.label}>{c.label}</p>
                  <p style={s.val}>{c.val}</p>
                </div>
              ))}
            </div>
            <p style={{ fontSize: '14px', color: '#888' }}>
              Subscription: {subscription?.status === 'active' ? `${subscription.plan?.toUpperCase()} (active)` : 'None — subscribe below!'}
            </p>
          </div>
        )}

        {/* Rentals */}
        {tab === 'rentals' && (
          <div>
            <h3 style={{ marginBottom: '16px' }}>My Rentals</h3>
            {rentals.length === 0 ? (
              <p style={{ color: '#aaa' }}>No rentals yet. <Link to="/products">Browse products.</Link></p>
            ) : (
              rentals.map(r => (
                <div key={r.id} style={{ border: '1px solid #ddd', padding: '14px', marginBottom: '10px', background: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <p style={{ fontSize: '13px', color: '#888' }}>Rental #{r.id} — Product #{r.product_id}</p>
                    <p style={{ fontSize: '14px', fontWeight: 'bold', margin: '4px 0' }}>{r.rental_start_date} → {r.rental_end_date}</p>
                    <p style={{ fontSize: '13px', color: '#555' }}>Status: <strong>{r.status}</strong> | Payment: {r.payment_status}</p>
                  </div>
                  {r.status === 'active' && (
                    <button onClick={() => handleReturn(r.id)} style={{ background: 'white', border: '1px solid #ccc', padding: '6px 14px', cursor: 'pointer', fontSize: '13px' }}>
                      Return Item
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Consultations */}
        {tab === 'consultations' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3>My Consultations</h3>
              <Link to="/stylists" style={{ background: '#333', color: 'white', padding: '7px 14px', textDecoration: 'none', fontSize: '13px' }}>Book New</Link>
            </div>
            {bookings.length === 0 ? (
              <p style={{ color: '#aaa' }}>No bookings yet. <Link to="/stylists">Book a stylist.</Link></p>
            ) : (
              bookings.map(b => (
                <div key={b.id} style={{ border: '1px solid #ddd', padding: '14px', marginBottom: '10px', background: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontSize: '13px', color: '#888' }}>Booking #{b.id}</p>
                    <p style={{ fontSize: '14px', fontWeight: 'bold', margin: '4px 0' }}>Stylist #{b.stylist_id}</p>
                    <p style={{ fontSize: '13px', color: '#555' }}>{b.booking_date} at {b.booking_time}</p>
                  </div>
                  <span style={{ background: '#eee', fontSize: '12px', padding: '3px 10px' }}>{b.status}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Subscription */}
        {tab === 'subscription' && (
          <div>
            <h3 style={{ marginBottom: '16px' }}>Subscription</h3>
            {subMsg && <div style={{ background: '#e0f7e0', border: '1px solid green', padding: '10px', marginBottom: '12px', fontSize: '14px' }}>{subMsg}</div>}
            {subError && <div style={{ background: '#ffe0e0', border: '1px solid red', padding: '10px', marginBottom: '12px', fontSize: '14px', color: 'red' }}>{subError}</div>}

            {subscription?.status === 'active' ? (
              <div style={{ border: '1px solid #ddd', padding: '20px', background: 'white' }}>
                <p style={{ fontSize: '13px', color: '#888' }}>Current Plan</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '6px 0' }}>{subscription.plan?.toUpperCase()}</p>
                <p style={{ fontSize: '14px', color: '#666' }}>Active until {subscription.end_date}</p>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {[
                  { plan: 'basic', features: ['Up to 2 rentals/month', '1 styling session/month'] },
                  { plan: 'premium', features: ['Unlimited rentals', 'Unlimited sessions', 'Priority booking'] },
                ].map(p => (
                  <div key={p.plan} style={{ border: '1px solid #ddd', padding: '20px', background: 'white', width: '220px' }}>
                    <h4 style={{ textTransform: 'capitalize', marginBottom: '10px' }}>{p.plan}</h4>
                    <ul style={{ paddingLeft: '16px', fontSize: '13px', color: '#555', marginBottom: '14px' }}>
                      {p.features.map(f => <li key={f} style={{ marginBottom: '4px' }}>{f}</li>)}
                    </ul>
                    <button onClick={() => handleSubscribe(p.plan)} style={{ background: '#333', color: 'white', padding: '8px', border: 'none', cursor: 'pointer', width: '100%', fontSize: '13px' }}>
                      Subscribe
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Wishlist */}
        {tab === 'wishlist' && (
          <div>
            <h3 style={{ marginBottom: '16px' }}>My Wishlist</h3>
            {wishlist.length === 0 ? (
              <p style={{ color: '#aaa' }}>Wishlist is empty. <Link to="/products">Browse products.</Link></p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {wishlist.map(w => (
                  <div key={w.id} style={{ border: '1px solid #ddd', padding: '14px', background: 'white', width: '180px' }}>
                    <p style={{ fontSize: '13px', color: '#888', marginBottom: '10px' }}>Product #{w.product_id}</p>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Link to={`/products/${w.product_id}`} style={{ background: '#333', color: 'white', padding: '6px 10px', textDecoration: 'none', fontSize: '12px', flex: 1, textAlign: 'center' }}>View</Link>
                      <button onClick={() => handleRemoveWishlist(w.product_id)} style={{ background: 'white', border: '1px solid #ccc', padding: '6px 8px', cursor: 'pointer', fontSize: '13px' }}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
