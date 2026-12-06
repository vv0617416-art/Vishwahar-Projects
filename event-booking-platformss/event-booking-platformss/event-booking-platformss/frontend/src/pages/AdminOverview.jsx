import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function AdminOverview() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const [evRes, bkRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/events/"),
        axios.get("http://127.0.0.1:8000/bookings/all", { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setEvents(evRes.data); setBookings(bkRes.data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  const totalRevenue = bookings.reduce((s, b) => s + Number(b.total_price), 0);
  const totalTickets = bookings.reduce((s, b) => s + Number(b.quantity), 0);
  const cancelled = bookings.filter(b => b.status === "cancelled").length;

  const stats = [
    { label: "Total Events", value: events.length, icon: "🎪", color: "var(--accent)" },
    { label: "Total Bookings", value: bookings.length, icon: "📋", color: "var(--blue)" },
    { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: "💰", color: "var(--green)" },
    { label: "Tickets Sold", value: totalTickets, icon: "🎟", color: "var(--accent2)" },
  ];

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading overview…</span></div>;

  return (
    <div className="page">
      <div className="fade-up" style={{ marginBottom: "32px" }}>
        <Link to="/admin"><button className="btn btn-secondary btn-sm" style={{ marginBottom: "16px" }}>← Dashboard</button></Link>
        <h1 className="page-title">Platform Overview</h1>
        <p className="page-subtitle">Real-time statistics and booking activity</p>
      </div>

      {/* Stats */}
      <div className="grid-4 fade-up" style={{ marginBottom: "36px" }}>
        {stats.map(({ label, value, icon, color }, i) => (
          <div key={label} className={`stat-card card fade-up-${i + 1}`} style={{ background: `${color}10`, borderColor: `${color}25` }}>
            <div style={{ fontSize: "24px", marginBottom: "12px" }}>{icon}</div>
            <div className="stat-label">{label}</div>
            <div className="stat-value" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Bookings Table */}
      <div className="card fade-up" style={{ padding: "0", overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: "18px", fontWeight: "700" }}>🧾 All Bookings</h2>
          <span className="badge badge-blue">{bookings.length} total</span>
        </div>
        {bookings.length === 0 ? (
          <div style={{ padding: "48px", textAlign: "center", color: "var(--text-muted)" }}>No bookings yet</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {["Booking ID", "User ID", "Event ID", "Qty", "Total", "Status", "Date"].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.id}>
                    <td><span style={{ fontFamily: "var(--font-head)", fontWeight: "600" }}>#{b.id}</span></td>
                    <td style={{ color: "var(--text-muted)" }}>{b.user_id}</td>
                    <td style={{ color: "var(--text-muted)" }}>{b.event_id}</td>
                    <td>{b.quantity}</td>
                    <td style={{ fontWeight: "600" }}>₹{b.total_price}</td>
                    <td>
                      {b.status === "cancelled"
                        ? <span className="badge badge-red">Cancelled</span>
                        : b.status === "confirmed"
                        ? <span className="badge badge-green">Confirmed</span>
                        : <span className="badge badge-blue">{b.status}</span>}
                    </td>
                    <td style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                      {b.created_at ? new Date(b.created_at).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
