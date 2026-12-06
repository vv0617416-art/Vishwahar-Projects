import { useEffect, useState } from "react";
import axios from "axios";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://127.0.0.1:8000/auth/me", { headers: { Authorization: `Bearer ${token}` } });
      setUser(res.data); setName(res.data.name); setEmail(res.data.email);
    } catch { }
    finally { setLoading(false); }
  };

  const updateProfile = async () => {
    setSaving(true); setSaved(false);
    try {
      const token = localStorage.getItem("token");
      await axios.put("http://127.0.0.1:8000/auth/update-profile", { name, email }, { headers: { Authorization: `Bearer ${token}` } });
      setSaved(true); fetchProfile();
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert(err.response?.data?.detail || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading profile…</span></div>;

  const initials = user?.name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?";

  return (
    <div style={{
      minHeight: "calc(100vh - 64px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "32px 24px",
    }}>
      <div style={{ width: "100%", maxWidth: "460px" }}>
        <div className="card fade-up" style={{ padding: "36px" }}>
          {/* Avatar + name */}
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <div style={{
              width: "80px", height: "80px", borderRadius: "50%",
              background: "var(--accent)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 14px",
              fontSize: "28px", fontWeight: "800",
              fontFamily: "var(--font-head)", color: "#fff",
              boxShadow: "0 4px 16px rgba(70, 229, 102, 0.3)",
            }}>{initials}</div>
            <h1 style={{ fontFamily: "var(--font-head)", fontSize: "22px", fontWeight: "800", color: "var(--text)", marginBottom: "8px" }}>{user?.name}</h1>
            <span className={`badge ${user?.role === "admin" ? "badge-purple" : "badge-blue"}`}>
              {user?.role === "admin" ? "👑 Admin" : "👤 User"}
            </span>
          </div>

          <hr className="divider" />

          {/* Form fields */}
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input className="input" type="text" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="input-group">
            <label className="input-label">Account Role</label>
            <input className="input" type="text" value={user?.role} disabled style={{ opacity: 0.55, cursor: "not-allowed" }} />
          </div>

          {/* Success message */}
          {saved && (
            <div style={{
              background: "var(--green-bg)", border: "1px solid #bbf7d0",
              borderRadius: "8px", padding: "12px 14px", marginBottom: "16px",
              color: "var(--green)", fontSize: "14px", fontWeight: "600",
            }}>
              ✅ Profile updated successfully!
            </div>
          )}

          <button onClick={updateProfile} disabled={saving} className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center" }}>
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
