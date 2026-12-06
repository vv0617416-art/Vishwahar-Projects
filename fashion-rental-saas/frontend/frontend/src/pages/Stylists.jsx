import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStylists } from '../api';

export default function Stylists() {
  const [stylists, setStylists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStylists().then(r => setStylists(r.data)).catch(() => setStylists([])).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '24px', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ marginBottom: '20px' }}>Our Stylists</h2>

      {loading ? (
        <p>Loading stylists...</p>
      ) : stylists.length === 0 ? (
        <p style={{ color: '#aaa' }}>No stylists available yet.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
          {stylists.map(s => (
            <div key={s.id} style={{ border: '1px solid #ddd', padding: '20px', background: 'white' }}>
              <div style={{ width: '50px', height: '50px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px', fontSize: '20px' }}>
                ✦
              </div>
              <span style={{ background: '#eee', fontSize: '11px', padding: '2px 8px' }}>{s.specialization || 'Fashion Stylist'}</span>
              <h4 style={{ marginTop: '10px', marginBottom: '6px' }}>Stylist #{s.id}</h4>
              <p style={{ fontSize: '13px', color: '#666', marginBottom: '14px' }}>{s.bio || 'Expert fashion stylist ready to help you.'}</p>
              <Link to={`/book-consultation/${s.id}`} style={{ display: 'block', background: '#333', color: 'white', padding: '8px', textDecoration: 'none', textAlign: 'center', fontSize: '13px' }}>
                Book Session
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
