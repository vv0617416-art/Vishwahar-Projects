import { useState, useEffect } from 'react';
import { stylistDashboard, addAvailability } from '../../api';

export default function StylistDashboard() {
  const [stats, setStats] = useState(null);
  const [stylistId, setStylistId] = useState('');
  const [tab, setTab] = useState('overview');
  const [avail, setAvail] = useState({ available_date: '', available_time: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    stylistDashboard().then(r => setStats(r.data)).catch(() => {});
  }, []);

  const handleAddAvail = async (e) => {
    e.preventDefault();
    setMsg(''); setError('');
    if (!stylistId) { setError('Enter your Stylist ID first.'); return; }
    try {
      await addAvailability(stylistId, { ...avail, available_time: avail.available_time + ':00' });
      setMsg('Availability added!');
      setAvail({ available_date: '', available_time: '' });
    } catch (err) { setError(err.response?.data?.detail || 'Failed'); }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#333', color: 'white', padding: '20px 24px' }}>
        <h2 style={{ margin: 0 }}>Stylist Dashboard</h2>
      </div>

      <div style={{ borderBottom: '1px solid #ddd', background: 'white', padding: '0 24px', display: 'flex' }}>
        {['overview', 'availability'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '12px 16px', border: 'none', background: 'none', cursor: 'pointer', borderBottom: tab === t ? '2px solid #333' : '2px solid transparent', fontWeight: tab === t ? 'bold' : 'normal', fontSize: '14px', textTransform: 'capitalize' }}>
            {t}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>
        {tab === 'overview' && (
          <div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
              {[
                { label: 'Upcoming', val: stats?.upcoming_consultations ?? '-' },
                { label: 'Completed', val: stats?.completed_consultations ?? '-' },
                { label: 'Total', val: stats?.total_bookings ?? '-' },
              ].map(c => (
                <div key={c.label} style={{ border: '1px solid #ddd', padding: '16px', background: 'white', minWidth: '140px' }}>
                  <p style={{ fontSize: '12px', color: '#888', marginBottom: '4px' }}>{c.label}</p>
                  <p style={{ fontSize: '28px', fontWeight: 'bold' }}>{c.val}</p>
                </div>
              ))}
            </div>
            {stats?.message && <p style={{ color: '#888', fontSize: '14px' }}>{stats.message} — Ask admin to set up your stylist profile.</p>}
          </div>
        )}

        {tab === 'availability' && (
          <div>
            <h3 style={{ marginBottom: '16px' }}>Manage Availability</h3>
            {msg && <div style={{ background: '#e0f7e0', border: '1px solid green', padding: '10px', marginBottom: '12px', fontSize: '14px' }}>{msg}</div>}
            {error && <div style={{ background: '#ffe0e0', border: '1px solid red', padding: '10px', marginBottom: '12px', fontSize: '14px', color: 'red' }}>{error}</div>}

            <div style={{ border: '1px solid #ddd', padding: '20px', background: 'white' }}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Your Stylist ID (given by admin)</label>
                <input type="number" placeholder="e.g. 1" value={stylistId} onChange={e => setStylistId(e.target.value)} style={{ padding: '7px', border: '1px solid #ccc', width: '160px' }} />
              </div>

              <form onSubmit={handleAddAvail}>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Date</label>
                    <input type="date" value={avail.available_date} onChange={e => setAvail({ ...avail, available_date: e.target.value })} required style={{ padding: '7px', border: '1px solid #ccc' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Time</label>
                    <input type="time" value={avail.available_time} onChange={e => setAvail({ ...avail, available_time: e.target.value })} required style={{ padding: '7px', border: '1px solid #ccc' }} />
                  </div>
                </div>
                <button type="submit" style={{ background: '#333', color: 'white', padding: '8px 20px', border: 'none', cursor: 'pointer' }}>Add Slot</button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
