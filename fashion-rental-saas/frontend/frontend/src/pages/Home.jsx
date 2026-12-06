import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>

      {/* Hero */}
      <div style={{ background: '#333', color: 'white', padding: '60px 20px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '36px', marginBottom: '10px' }}>Fashion Rental Platform</h1>
        <p style={{ fontSize: '16px', color: '#ccc', marginBottom: '20px' }}>
          Rent designer clothes. Book personal stylists.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <Link to="/products" style={{ background: 'white', color: '#333', padding: '10px 20px', textDecoration: 'none' }}>
            Browse Products
          </Link>
          <Link to="/register" style={{ background: '#555', color: 'white', padding: '10px 20px', textDecoration: 'none' }}>
            Register
          </Link>
        </div>
      </div>

      {/* How it works */}
      <div style={{ padding: '40px 20px', maxWidth: '900px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>How It Works</h2>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { num: '1', title: 'Browse & Select', desc: 'Explore our collection of designer pieces. Filter by category and price.' },
            { num: '2', title: 'Rent with Ease', desc: 'Choose your rental dates and confirm your booking.' },
            { num: '3', title: 'Style Consultation', desc: 'Book a personal stylist session for curated outfit suggestions.' },
          ].map(f => (
            <div key={f.num} style={{ border: '1px solid #ddd', padding: '20px', width: '240px', background: 'white' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#999', marginBottom: '8px' }}>{f.num}</div>
              <h3 style={{ marginBottom: '8px' }}>{f.title}</h3>
              <p style={{ color: '#666', fontSize: '14px' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Plans */}
      <div style={{ background: '#f0f0f0', padding: '40px 20px', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '30px' }}>Membership Plans</h2>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { plan: 'Basic', features: ['2 rentals/month', '1 styling session/month', 'Full collection access'] },
            { plan: 'Premium', features: ['Unlimited rentals', 'Unlimited sessions', 'Priority booking', 'Exclusive pieces'] },
          ].map(p => (
            <div key={p.plan} style={{ border: '1px solid #ccc', padding: '24px', width: '220px', background: 'white' }}>
              <h3 style={{ marginBottom: '12px' }}>{p.plan}</h3>
              <ul style={{ textAlign: 'left', paddingLeft: '16px', marginBottom: '16px', color: '#555', fontSize: '14px' }}>
                {p.features.map(f => <li key={f} style={{ marginBottom: '6px' }}>{f}</li>)}
              </ul>
              <Link to="/register" style={{ display: 'block', background: '#333', color: 'white', padding: '8px', textDecoration: 'none', textAlign: 'center' }}>
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer style={{ background: '#333', color: '#aaa', padding: '20px', textAlign: 'center', fontSize: '14px' }}>
        FashionRent — Fashion Rental & Personal Styling Platform
      </footer>
    </div>
  );
}
