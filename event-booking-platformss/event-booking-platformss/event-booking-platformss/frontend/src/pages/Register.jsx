import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await axios.post("http://127.0.0.1:8000/auth/register", form);
      window.location.href = "/login";
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed");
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
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{
            width: "52px", height: "52px",
            background: "var(--accent-bg)",
            borderRadius: "14px", margin: "0 auto 16px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "24px",
          }}>✨</div>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: "24px", fontWeight: "800", marginBottom: "6px", color: "var(--text)" }}>
            Create your account
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
            Start booking events in just seconds
          </p>
        </div>

        {error && (
          <div style={{
            background: "var(--red-bg)", border: "1px solid #fecaca",
            borderRadius: "8px", padding: "12px 14px", marginBottom: "18px",
            color: "var(--red)", fontSize: "14px",
          }}>⚠️ {error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input className="input" type="text" name="name" placeholder="John Doe"
              value={form.name} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input className="input" type="email" name="email" placeholder="you@example.com"
              value={form.email} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label className="input-label">Password</label>
            <input className="input" type="password" name="password" placeholder="At least 8 characters"
              value={form.password} onChange={handleChange} required />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}
            style={{ width: "100%", justifyContent: "center", marginTop: "8px" }}>
            {loading ? "Creating account…" : "Create Account →"}
          </button>
        </form>

        <div style={{ borderTop: "1px solid var(--border)", marginTop: "24px", paddingTop: "20px", textAlign: "center" }}>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "var(--accent)", fontWeight: "700" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
