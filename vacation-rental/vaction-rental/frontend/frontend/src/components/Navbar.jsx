import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav style={{ backgroundColor: 'white', borderBottom: '1px solid #ddd', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Link to="/properties" style={{ fontSize: '20px', fontWeight: 'bold', color: '#333', textDecoration: 'none' }}>
        StayLux
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Link to="/properties" style={{ color: '#555', textDecoration: 'none', fontSize: '14px' }}>Explore</Link>

        {!user ? (
          <>
            <Link to="/login" style={{ color: '#555', textDecoration: 'none', fontSize: '14px' }}>Sign In</Link>
            <Link to="/register" style={{ backgroundColor: '#bc8450', color: 'white', padding: '8px 16px', borderRadius: '4px', textDecoration: 'none', fontSize: '14px' }}>Register</Link>
          </>
        ) : (
          <>
            {user.role === 'host' && (
              <>
                <Link to="/host/property/new" style={{ color: '#555', textDecoration: 'none', fontSize: '14px' }}>+ List Property</Link>
                <Link to="/dashboard/host" style={{ color: '#555', textDecoration: 'none', fontSize: '14px' }}>Dashboard</Link>
              </>
            )}
            {user.role === 'guest' && (
              <Link to="/dashboard/guest" style={{ color: '#555', textDecoration: 'none', fontSize: '14px' }}>My Trips</Link>
            )}
            {user.role === 'admin' && (
              <Link to="/dashboard/admin" style={{ color: '#555', textDecoration: 'none', fontSize: '14px' }}>Admin</Link>
            )}
            <span style={{ fontSize: '13px', color: '#888' }}>{user.email}</span>
            <button onClick={handleLogout} style={{ backgroundColor: '#f5f5f5', border: '1px solid #ddd', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', color: '#555' }}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  )
}
