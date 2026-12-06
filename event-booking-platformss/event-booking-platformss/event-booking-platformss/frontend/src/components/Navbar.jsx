import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

function Navbar() {
  const token = localStorage.getItem("token");
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [role, setRole] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (token) {
      const stored = localStorage.getItem("user_role");
      setRole(stored);
    }
  }, [token]);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user_role");
    window.location.href = "/login";
  }

  const isActive = (path) => location.pathname === path;

  const navLink = (to, label) => (
    <Link
      to={to}
      onClick={() => setMenuOpen(false)}
      style={{
        color: isActive(to) ? "var(--accent)" : "var(--text-muted)",
        fontWeight: isActive(to) ? "700" : "500",
        fontSize: "14px",
        textDecoration: "none",
        padding: "6px 12px",
        borderRadius: "8px",
        background: isActive(to) ? "var(--accent-bg)" : "transparent",
        transition: "all 0.18s",
      }}
      onMouseEnter={e => { if (!isActive(to)) e.currentTarget.style.background = "var(--bg3)"; }}
      onMouseLeave={e => { if (!isActive(to)) e.currentTarget.style.background = "transparent"; }}
    >
      {label}
    </Link>
  );

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(255,255,255,0.92)",
      backdropFilter: "blur(12px)",
      borderBottom: "1.5px solid var(--border)",
      boxShadow: scrolled ? "0 2px 12px rgba(0,0,0,0.06)" : "none",
      transition: "box-shadow 0.3s",
    }}>
      <div style={{
        maxWidth: "1240px", margin: "0 auto", padding: "0 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: "64px",
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "36px", height: "36px",
            background: "var(--accent)",
            borderRadius: "10px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "18px",
          }}>🎫</div>
          <span style={{
            fontFamily: "var(--font-head)", fontWeight: "800", fontSize: "18px",
            color: "var(--accent)",
          }}>Eventix</span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {navLink("/events", "Events")}
          {token && navLink("/my-bookings", "My Bookings")}
          {token && navLink("/profile", "Profile")}
          {(token && role === "admin") && navLink("/admin", "Admin")}
        </div>

        {/* Auth */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {token ? (
            <button onClick={logout} className="btn btn-danger btn-sm">
              Sign Out
            </button>
          ) : (
            <>
              <Link to="/login">
                <button className="btn btn-secondary btn-sm">Login</button>
              </Link>
              <Link to="/register">
                <button className="btn btn-primary btn-sm">Register</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
