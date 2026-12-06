import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/auth/login", { email, password });
      localStorage.setItem("token", res.data.access_token);
      const meRes = await axios.get("http://127.0.0.1:8000/auth/me", {
        headers: { Authorization: `Bearer ${res.data.access_token}` }
      });
      localStorage.setItem("user_role", meRes.data.role);
      window.location.href = meRes.data.role === "admin" ? "/admin" : "/events";
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "calc(100vh - 64px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "24px",
    }}>
      <div className="card fade-up" style={{ width: "100%", maxWidth: "420px", padding: "40px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{
            width: "52px", height: "52px",
            background: "var(--accent-bg)",
            borderRadius: "14px", margin: "0 auto 16px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "24px",
          }}>🎫</div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: "24px", fontWeight: "800", marginBottom: "6px", color: "var(--text)" }}>
            Welcome back!
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
            Sign in to your Eventix account
          </p>
        </div>

        {error && (
          <div style={{
            background: "var(--red-bg)", border: "1px solid #fecaca",
            borderRadius: "8px", padding: "12px 14px", marginBottom: "18px",
            color: "var(--red)", fontSize: "14px", display: "flex", gap: "8px",
          }}>⚠️ {error}</div>
        )}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input className="input" type="email" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="input-group">
            <label className="input-label">Password</label>
            <input className="input" type="password" placeholder="Enter your password"
              value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}
            style={{ width: "100%", justifyContent: "center", marginTop: "8px" }}>
            {loading ? "Signing in…" : "Sign In →"}
          </button>
        </form>

        <div style={{ borderTop: "1px solid var(--border)", marginTop: "24px", paddingTop: "20px", textAlign: "center" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "var(--accent)", fontWeight: "700" }}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
