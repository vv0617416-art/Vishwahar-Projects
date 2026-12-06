import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/events/");
      setEvents(res.data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event? This action cannot be undone.")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://127.0.0.1:8000/events/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setEvents(ev => ev.filter(e => e.id !== id));
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete event");
    }
  };

  const filtered = search ? events.filter(e => e.title.toLowerCase().includes(search.toLowerCase())) : events;

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading events…</span></div>;

  return (
    <div className="page">
      <div className="fade-up" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "20px", marginBottom: "28px" }}>
        <div>
          <Link to="/admin"><button className="btn btn-secondary btn-sm" style={{ marginBottom: "16px" }}>← Dashboard</button></Link>
          <h1 className="page-title">Manage Events</h1>
          <p className="page-subtitle">{events.length} events on the platform</p>
        </div>
        <Link to="/create-event"><button className="btn btn-primary">➕ Create Event</button></Link>
      </div>

      <input className="input fade-up" type="text" placeholder="🔍  Search events…"
        value={search} onChange={e => setSearch(e.target.value)}
        style={{ maxWidth: "400px", marginBottom: "24px" }} />

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>🔍</div>
          <h3>No events found</h3>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {filtered.map((ev, i) => {
            const sold = ev.available_tickets <= 0;
            const low = ev.available_tickets <= 10 && !sold;
            return (
              <div key={ev.id} className={`card fade-up fade-up-${(i % 4) + 1}`} style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
                <img src={ev.image || `https://picsum.photos/seed/${ev.id}/120/80`}
                  alt={ev.title}
                  style={{ width: "90px", height: "60px", objectFit: "cover", borderRadius: "8px", flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: "200px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px", flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "var(--font-head)", fontWeight: "700", fontSize: "16px" }}>{ev.title}</span>
                    {sold ? <span className="badge badge-red">Sold Out</span>
                      : low ? <span className="badge badge-orange">Few Left</span>
                      : <span className="badge badge-green">Available</span>}
                  </div>
                  <div style={{ display: "flex", gap: "20px", fontSize: "13px", color: "var(--text-muted)", flexWrap: "wrap" }}>
                    <span>📍 {ev.location}</span>
                    <span>🎟 {ev.available_tickets}/{ev.total_tickets}</span>
                    <span>💰 ₹{ev.ticket_price}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <Link to={`/edit-event/${ev.id}`}>
                    <button className="btn btn-secondary btn-sm">✏ Edit</button>
                  </Link>
                  <button onClick={() => handleDelete(ev.id)} className="btn btn-danger btn-sm">🗑 Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
