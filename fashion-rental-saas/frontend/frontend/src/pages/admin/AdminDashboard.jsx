import { useState, useEffect } from 'react';
import { adminDashboard, getProducts, createProduct, updateProduct, deleteProduct, uploadProductImage, getStylists, createStylist, addAvailability } from '../../api';

const inp = { padding: '7px', border: '1px solid #ccc', width: '100%', boxSizing: 'border-box', marginBottom: '2px' };
const btn = { background: '#333', color: 'white', padding: '8px 16px', border: 'none', cursor: 'pointer', fontSize: '13px' };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [stylists, setStylists] = useState([]);
  const [tab, setTab] = useState('overview');
  const [prodForm, setProdForm] = useState({ name: '', category: '', description: '', rental_price: '', quantity_available: '', image_url: '' });
  const [editingProd, setEditingProd] = useState(null);
  const [prodMsg, setProdMsg] = useState('');
  const [prodError, setProdError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [stylistForm, setStylistForm] = useState({ user_id: '', specialization: '', bio: '' });
  const [stylistMsg, setStylistMsg] = useState('');
  const [stylistError, setStylistError] = useState('');
  const [availStylistId, setAvailStylistId] = useState('');
  const [availForm, setAvailForm] = useState({ available_date: '', available_time: '' });
  const [availMsg, setAvailMsg] = useState('');

  const loadAll = async () => {
    try {
      const [s, p, st] = await Promise.all([adminDashboard(), getProducts(), getStylists()]);
      setStats(s.data); setProducts(p.data); setStylists(st.data);
    } catch {}
  };

  useEffect(() => { loadAll(); }, []);

  const handleProdSubmit = async (e) => {
    e.preventDefault();
    setProdMsg(''); setProdError('');
    try {
      let imageUrl = prodForm.image_url;
      if (imageFile) {
        setUploading(true);
        const fd = new FormData();
        fd.append('file', imageFile);
        const res = await uploadProductImage(fd);
        imageUrl = res.data.image_url;
        setUploading(false);
      }
      const data = { ...prodForm, rental_price: parseFloat(prodForm.rental_price), quantity_available: parseInt(prodForm.quantity_available), image_url: imageUrl };
      if (editingProd) {
        await updateProduct(editingProd, data);
        setProdMsg('Product updated!');
        setEditingProd(null);
      } else {
        await createProduct(data);
        setProdMsg('Product created!');
      }
      setProdForm({ name: '', category: '', description: '', rental_price: '', quantity_available: '', image_url: '' });
      setImageFile(null);
      loadAll();
    } catch (err) { setProdError(err.response?.data?.detail || 'Failed'); setUploading(false); }
  };

  const handleDeleteProd = async (id) => {
    if (!confirm('Delete this product?')) return;
    try { await deleteProduct(id); loadAll(); } catch {}
  };

  const handleEditProd = (p) => {
    setEditingProd(p.id);
    setProdForm({ name: p.name, category: p.category || '', description: p.description || '', rental_price: p.rental_price, quantity_available: p.quantity_available, image_url: p.image_url || '' });
    setTab('products');
  };

  const handleStylistSubmit = async (e) => {
    e.preventDefault();
    setStylistMsg(''); setStylistError('');
    try {
      await createStylist({ ...stylistForm, user_id: parseInt(stylistForm.user_id) });
      setStylistMsg('Stylist created!');
      setStylistForm({ user_id: '', specialization: '', bio: '' });
      loadAll();
    } catch (err) { setStylistError(err.response?.data?.detail || 'Failed'); }
  };

  const handleAddAvail = async (e) => {
    e.preventDefault();
    setAvailMsg('');
    try {
      await addAvailability(parseInt(availStylistId), { ...availForm, available_time: availForm.available_time + ':00' });
      setAvailMsg('Slot added!');
      setAvailForm({ available_date: '', available_time: '' });
    } catch (err) { setAvailMsg(err.response?.data?.detail || 'Failed'); }
  };

  const lbl = (text) => <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '3px' }}>{text}</label>;
  const msg = (text, green) => text ? <div style={{ background: green ? '#e0f7e0' : '#ffe0e0', border: `1px solid ${green ? 'green' : 'red'}`, padding: '8px', marginBottom: '10px', fontSize: '13px', color: green ? 'inherit' : 'red' }}>{text}</div> : null;

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#333', color: 'white', padding: '20px 24px' }}>
        <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
      </div>

      <div style={{ borderBottom: '1px solid #ddd', background: 'white', padding: '0 24px', display: 'flex' }}>
        {['overview', 'products', 'stylists'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '12px 16px', border: 'none', background: 'none', cursor: 'pointer', borderBottom: tab === t ? '2px solid #333' : '2px solid transparent', fontWeight: tab === t ? 'bold' : 'normal', fontSize: '14px', textTransform: 'capitalize' }}>
            {t}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px' }}>
        {/* Overview */}
        {tab === 'overview' && (
          <div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
              {[
                { label: 'Total Revenue', val: stats ? `₹${stats.total_revenue}` : '-' },
                { label: 'Active Rentals', val: stats?.active_rentals ?? '-' },
                { label: 'Products', val: stats?.total_products ?? '-' },
                { label: 'Customers', val: stats?.total_customers ?? '-' },
              ].map(c => (
                <div key={c.label} style={{ border: '1px solid #ddd', padding: '16px', background: 'white', minWidth: '140px' }}>
                  <p style={{ fontSize: '12px', color: '#888', marginBottom: '4px' }}>{c.label}</p>
                  <p style={{ fontSize: '26px', fontWeight: 'bold' }}>{c.val}</p>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ border: '1px solid #ddd', padding: '16px', background: 'white', flex: 1 }}>
                <h4 style={{ marginBottom: '8px' }}>Products</h4>
                <p style={{ fontSize: '14px', color: '#666', marginBottom: '12px' }}>{products.length} total products.</p>
                <button onClick={() => setTab('products')} style={{ ...btn }}>Manage Products</button>
              </div>
              <div style={{ border: '1px solid #ddd', padding: '16px', background: 'white', flex: 1 }}>
                <h4 style={{ marginBottom: '8px' }}>Stylists</h4>
                <p style={{ fontSize: '14px', color: '#666', marginBottom: '12px' }}>{stylists.length} registered stylists.</p>
                <button onClick={() => setTab('stylists')} style={{ ...btn }}>Manage Stylists</button>
              </div>
            </div>
          </div>
        )}

        {/* Products */}
        {tab === 'products' && (
          <div>
            <div style={{ border: '1px solid #ddd', padding: '20px', background: 'white', marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '14px' }}>{editingProd ? 'Edit Product' : 'Add Product'}</h3>
              {msg(prodMsg, true)}{msg(prodError, false)}
              <form onSubmit={handleProdSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <div>{lbl('Product Name')}<input style={inp} value={prodForm.name} onChange={e => setProdForm({ ...prodForm, name: e.target.value })} required /></div>
                  <div>{lbl('Category')}<input style={inp} value={prodForm.category} onChange={e => setProdForm({ ...prodForm, category: e.target.value })} /></div>
                  <div style={{ gridColumn: '1/-1' }}>{lbl('Description')}<textarea style={{ ...inp, height: '70px', resize: 'none' }} value={prodForm.description} onChange={e => setProdForm({ ...prodForm, description: e.target.value })} /></div>
                  <div>{lbl('Rental Price (₹/day)')}<input style={inp} type="number" step="0.01" value={prodForm.rental_price} onChange={e => setProdForm({ ...prodForm, rental_price: e.target.value })} required /></div>
                  <div>{lbl('Quantity')}<input style={inp} type="number" value={prodForm.quantity_available} onChange={e => setProdForm({ ...prodForm, quantity_available: e.target.value })} required /></div>
                  <div>{lbl('Image URL (optional)')}<input style={inp} placeholder="https://..." value={prodForm.image_url} onChange={e => setProdForm({ ...prodForm, image_url: e.target.value })} /></div>
                  <div>{lbl('Upload Image')}<input type="file" accept="image/*" style={{ fontSize: '13px' }} onChange={e => setImageFile(e.target.files[0])} /></div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" disabled={uploading} style={{ ...btn }}>{uploading ? 'Uploading...' : editingProd ? 'Update Product' : 'Create Product'}</button>
                  {editingProd && <button type="button" onClick={() => { setEditingProd(null); setProdForm({ name: '', category: '', description: '', rental_price: '', quantity_available: '', image_url: '' }); }} style={{ background: 'white', border: '1px solid #ccc', padding: '8px 16px', cursor: 'pointer' }}>Cancel</button>}
                </div>
              </form>
            </div>

            <div style={{ border: '1px solid #ddd', background: 'white', overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #ddd' }}>
                <h4 style={{ margin: 0 }}>Product Inventory ({products.length})</h4>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead><tr style={{ background: '#f8f8f8' }}>
                    {['ID', 'Name', 'Category', 'Price/day', 'Stock', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', color: '#888', fontWeight: 'normal' }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} style={{ borderTop: '1px solid #eee' }}>
                        <td style={{ padding: '10px 14px', color: '#aaa', fontSize: '12px' }}>{p.id}</td>
                        <td style={{ padding: '10px 14px', fontWeight: 'bold' }}>{p.name}</td>
                        <td style={{ padding: '10px 14px', color: '#666' }}>{p.category || '—'}</td>
                        <td style={{ padding: '10px 14px' }}>₹{p.rental_price}</td>
                        <td style={{ padding: '10px 14px' }}>{p.quantity_available}</td>
                        <td style={{ padding: '10px 14px' }}>
                          <button onClick={() => handleEditProd(p)} style={{ background: 'white', border: '1px solid #ccc', padding: '4px 10px', cursor: 'pointer', fontSize: '12px', marginRight: '6px' }}>Edit</button>
                          <button onClick={() => handleDeleteProd(p.id)} style={{ background: 'white', border: '1px solid #f99', color: 'red', padding: '4px 10px', cursor: 'pointer', fontSize: '12px' }}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Stylists */}
        {tab === 'stylists' && (
          <div>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '24px' }}>
              <div style={{ border: '1px solid #ddd', padding: '20px', background: 'white', flex: 1, minWidth: '280px' }}>
                <h3 style={{ marginBottom: '14px' }}>Add Stylist</h3>
                {msg(stylistMsg, true)}{msg(stylistError, false)}
                <form onSubmit={handleStylistSubmit}>
                  <div style={{ marginBottom: '10px' }}>{lbl('User ID (must have role: stylist)')}<input style={inp} type="number" value={stylistForm.user_id} onChange={e => setStylistForm({ ...stylistForm, user_id: e.target.value })} required /></div>
                  <div style={{ marginBottom: '10px' }}>{lbl('Specialization')}<input style={inp} placeholder="e.g. Bridal, Casual" value={stylistForm.specialization} onChange={e => setStylistForm({ ...stylistForm, specialization: e.target.value })} /></div>
                  <div style={{ marginBottom: '12px' }}>{lbl('Bio')}<textarea style={{ ...inp, height: '70px', resize: 'none' }} value={stylistForm.bio} onChange={e => setStylistForm({ ...stylistForm, bio: e.target.value })} /></div>
                  <button type="submit" style={{ ...btn }}>Create Stylist</button>
                </form>
              </div>

              <div style={{ border: '1px solid #ddd', padding: '20px', background: 'white', flex: 1, minWidth: '280px' }}>
                <h3 style={{ marginBottom: '14px' }}>Add Availability Slot</h3>
                {availMsg && <div style={{ background: '#e0f7e0', border: '1px solid green', padding: '8px', marginBottom: '10px', fontSize: '13px' }}>{availMsg}</div>}
                <form onSubmit={handleAddAvail}>
                  <div style={{ marginBottom: '10px' }}>{lbl('Stylist ID')}<input style={inp} type="number" value={availStylistId} onChange={e => setAvailStylistId(e.target.value)} required /></div>
                  <div style={{ marginBottom: '10px' }}>{lbl('Date')}<input type="date" style={inp} value={availForm.available_date} onChange={e => setAvailForm({ ...availForm, available_date: e.target.value })} required /></div>
                  <div style={{ marginBottom: '12px' }}>{lbl('Time')}<input type="time" style={inp} value={availForm.available_time} onChange={e => setAvailForm({ ...availForm, available_time: e.target.value })} required /></div>
                  <button type="submit" style={{ ...btn }}>Add Slot</button>
                </form>
              </div>
            </div>

            <div style={{ border: '1px solid #ddd', background: 'white' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #ddd' }}>
                <h4 style={{ margin: 0 }}>Stylists ({stylists.length})</h4>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead><tr style={{ background: '#f8f8f8' }}>
                  {['ID', 'User ID', 'Specialization', 'Bio'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', color: '#888', fontWeight: 'normal' }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {stylists.map(s => (
                    <tr key={s.id} style={{ borderTop: '1px solid #eee' }}>
                      <td style={{ padding: '10px 14px', color: '#aaa', fontSize: '12px' }}>{s.id}</td>
                      <td style={{ padding: '10px 14px' }}>{s.user_id}</td>
                      <td style={{ padding: '10px 14px', color: '#666' }}>{s.specialization || '—'}</td>
                      <td style={{ padding: '10px 14px', color: '#666', fontSize: '13px', maxWidth: '260px' }}>{s.bio || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
