import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, addToWishlist } from '../api';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('');
  const [wishlistMsg, setWishlistMsg] = useState({});

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (minPrice) params.min_price = minPrice;
      if (maxPrice) params.max_price = maxPrice;
      if (sort) params.sort = sort;
      const res = await getProducts(params);
      setProducts(res.data);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleWishlist = async (id) => {
    try {
      await addToWishlist(id);
      setWishlistMsg(prev => ({ ...prev, [id]: 'Added!' }));
      setTimeout(() => setWishlistMsg(prev => ({ ...prev, [id]: '' })), 2000);
    } catch (err) {
      setWishlistMsg(prev => ({ ...prev, [id]: err.response?.data?.detail || 'Error' }));
      setTimeout(() => setWishlistMsg(prev => ({ ...prev, [id]: '' })), 2000);
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', maxWidth: '1100px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '16px' }}>Products</h2>

      {/* Filters */}
      <div style={{ background: '#f0f0f0', padding: '16px', marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Search</label>
          <input
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '6px', border: '1px solid #ccc', width: '180px' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Min Price (₹)</label>
          <input
            type="number"
            value={minPrice}
            onChange={e => setMinPrice(e.target.value)}
            style={{ padding: '6px', border: '1px solid #ccc', width: '100px' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Max Price (₹)</label>
          <input
            type="number"
            value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)}
            style={{ padding: '6px', border: '1px solid #ccc', width: '100px' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Sort By</label>
          <select value={sort} onChange={e => setSort(e.target.value)} style={{ padding: '6px', border: '1px solid #ccc' }}>
            <option value="">Default</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </div>
        <button onClick={fetchProducts} style={{ background: '#333', color: 'white', padding: '7px 16px', border: 'none', cursor: 'pointer' }}>
          Filter
        </button>
      </div>

      {/* Products Grid */}
      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
          {products.map(p => (
            <div key={p.id} style={{ border: '1px solid #ddd', background: 'white', overflow: 'hidden' }}>
              <div style={{ height: '200px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {p.image_url ? (
                  <img
                    src={p.image_url.startsWith('/') ? `http://localhost:8000${p.image_url}` : p.image_url}
                    alt={p.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{ color: '#aaa', fontSize: '13px' }}>No Image</span>
                )}
              </div>
              <div style={{ padding: '12px' }}>
                {p.category && <span style={{ background: '#eee', fontSize: '11px', padding: '2px 8px', marginBottom: '6px', display: 'inline-block' }}>{p.category}</span>}
                <h4 style={{ margin: '6px 0 4px', fontSize: '15px' }}>{p.name}</h4>
                <p style={{ color: '#333', fontWeight: 'bold', marginBottom: '4px' }}>₹{p.rental_price}/day</p>
                <p style={{ fontSize: '12px', color: '#888', marginBottom: '10px' }}>
                  {p.quantity_available > 0 ? `${p.quantity_available} available` : 'Out of stock'}
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link to={`/products/${p.id}`} style={{ background: '#333', color: 'white', padding: '6px 12px', textDecoration: 'none', fontSize: '13px', flex: 1, textAlign: 'center' }}>
                    View
                  </Link>
                  <button
                    onClick={() => handleWishlist(p.id)}
                    style={{ background: 'white', border: '1px solid #ccc', padding: '6px 10px', cursor: 'pointer', fontSize: '13px' }}
                    title="Add to Wishlist"
                  >
                    {wishlistMsg[p.id] === 'Added!' ? '✓' : '♡'}
                  </button>
                </div>
                {wishlistMsg[p.id] && <p style={{ fontSize: '12px', color: 'green', marginTop: '4px' }}>{wishlistMsg[p.id]}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
