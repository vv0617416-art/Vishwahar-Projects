import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashPath = user?.role === 'admin' ? '/admin' : user?.role === 'stylist' ? '/stylist' : '/customer';

  return (
    <nav style={{ background: '#333', padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '20px', fontWeight: 'bold' }}>
        FashionRent
      </Link>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <Link to="/products" style={{ color: 'white', textDecoration: 'none' }}>Products</Link>
        <Link to="/stylists" style={{ color: 'white', textDecoration: 'none' }}>Stylists</Link>

        {user ? (
          <>
            <Link to={dashPath} style={{ color: 'white', textDecoration: 'none' }}>Dashboard</Link>
            <span style={{ color: '#aaa', fontSize: '13px' }}>({user.role})</span>
            <button onClick={handleLogout} style={{ background: '#555', color: 'white', border: 'none', padding: '5px 12px', cursor: 'pointer' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
            <Link to="/register" style={{ background: 'white', color: '#333', padding: '5px 12px', textDecoration: 'none' }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
