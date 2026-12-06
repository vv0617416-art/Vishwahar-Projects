import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams, Link } from "react-router-dom";

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", description: "", location: "", image: "", event_date: "", total_tickets: "", ticket_price: ""  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { fetchEvent(); }, []);

  const fetchEvent = async () => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/events/${id}`);
      const ev = res.data;
      setForm({
        title: ev.title || "", description: ev.description || "",
        location: ev.location || "", image: ev.image || "",
        event_date: ev.event_date ? ev.event_date.slice(0, 16) : "",
        total_tickets: ev.total_tickets || "", ticket_price: ev.ticket_price || "",
      });
    } catch { setError("Failed to load event"); }
    finally { setLoading(false); }
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setUpdating(true);
    try {
      const token = localStorage.getItem("token");
      await axios.put(`http://127.0.0.1:8000/events/${id}`, {
        ...form,
        total_tickets: Number(form.total_tickets),
        ticket_price: Number(form.ticket_price),
      }, { headers: { Authorization: `Bearer ${token}` } });
      navigate("/admin/events");
    } catch (err) {
      setError(err.response?.data?.detail || "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading event…</span></div>;

  return (
    <div className="page-sm">
      <Link to="/admin/events"><button className="btn btn-secondary btn-sm" style={{ marginBottom: "24px" }}>← Manage Events</button></Link>

      <div className="card fade-up" style={{ padding: "40px" }}>
        <h1 style={{ fontFamily: "var(--font-head)", fontSize: "26px", fontWeight: "800", marginBottom: "8px" }}>Edit Event</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "28px" }}>Update event #{id} details</p>

        {error && (
          <div style={{ background: "rgba(249,95,118,0.1)", border: "1px solid rgba(249,95,118,0.25)", borderRadius: "8px", padding: "12px 16px", marginBottom: "20px", color: "var(--red)", fontSize: "14px" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {[
            { name: "title", label: "Event Title", type: "text", full: true },
            { name: "description", label: "Description", type: "textarea", full: true },
            { name: "location", label: "Location", type: "text" },
            { name: "image", label: "Image URL", type: "text" },
            { name: "event_date", label: "Event Date & Time", type: "datetime-local" },
            { name: "total_tickets", label: "Total Tickets", type: "number" },
            { name: "ticket_price", label: "Ticket Price (₹)", type: "number" },
          ].map(({ name, label, type, full }) => (
            <div key={name} className="input-group">
              <label className="input-label">{label}</label>
              {type === "textarea" ? (
                <textarea className="input" name={name} value={form[name]} onChange={handleChange}
                  required style={{ minHeight: "100px", resize: "vertical" }} />
              ) : (
                <input className="input" type={type} name={name} value={form[name]}
                  onChange={handleChange} required={name !== "image"} />
              )}
            </div>
          ))}

          <button type="submit" disabled={updating} className="btn btn-primary btn-lg"
            style={{ width: "100%", justifyContent: "center", marginTop: "8px" }}>
            {updating ? "Updating…" : "✅ Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
