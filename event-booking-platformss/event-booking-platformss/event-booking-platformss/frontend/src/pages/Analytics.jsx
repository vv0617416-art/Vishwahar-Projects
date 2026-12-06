import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function Bar({ label, value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div style={{ marginBottom: "18px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "13px" }}>
        <span style={{ fontWeight: "500", color: "var(--text)" }}>{label}</span>
        <span style={{ color: "var(--text-muted)" }}>{typeof value === "number" && value >= 1000 ? `₹${value.toLocaleString()}` : value}</span>
      </div>
      <div style={{ height: "8px", borderRadius: "4px", background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`, borderRadius: "4px",
          background: color, transition: "width 0.8s cubic-bezier(.4,0,.2,1)",
        }} />
      </div>
    </div>
  );
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, []);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      const [evRes, revRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/admin/analytics/events", { headers }),
        axios.get("http://127.0.0.1:8000/admin/analytics/revenue", { headers }),
      ]);
      setData(evRes.data); setRevenue(revRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading analytics…</span></div>;

  // Build chart data from API response
  const eventStats = Array.isArray(data) ? data : (data?.events || []);
  const revenueStats = Array.isArray(revenue) ? revenue : (revenue?.revenue || []);

  const maxBookings = Math.max(...eventStats.map(e => e.total_bookings || 0), 1);
  const maxRevenue = Math.max(...revenueStats.map(e => Number(e.revenue || 0)), 1);

  return (
    <div className="page">
      <div className="fade-up" style={{ marginBottom: "32px" }}>
        <Link to="/admin"><button className="btn btn-secondary btn-sm" style={{ marginBottom: "16px" }}>← Dashboard</button></Link>
        <h1 className="page-title">Analytics</h1>
        <p className="page-subtitle">Revenue and booking performance by event</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "start" }}>
        {/* Bookings Chart */}
        <div className="card fade-up" style={{ padding: "28px" }}>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: "16px", fontWeight: "700", marginBottom: "24px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span>🎟</span> Bookings by Event
          </h2>
          {eventStats.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>No data available yet</p>
          ) : (
            eventStats.map(e => (
              <Bar key={e.event_id || e.title} label={e.title || `Event #${e.event_id}`}
                value={e.total_bookings || 0} max={maxBookings}
                color="linear-gradient(90deg, var(--accent), var(--accent2))" />
            ))
          )}
        </div>

        {/* Revenue Chart */}
        <div className="card fade-up fade-up-1" style={{ padding: "28px" }}>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: "16px", fontWeight: "700", marginBottom: "24px", display: "flex", alignItems: "center", gap: "8px" }}>
            <span>💰</span> Revenue by Event
          </h2>
          {revenueStats.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>No data available yet</p>
          ) : (
            revenueStats.map(e => (
              <Bar key={e.event_id || e.title} label={e.title || `Event #${e.event_id}`}
                value={Number(e.revenue || 0)} max={maxRevenue}
                color="linear-gradient(90deg, var(--green), #34d399)" />
            ))
          )}
        </div>
      </div>

      {/* Summary stats */}
      {(eventStats.length > 0 || revenueStats.length > 0) && (
        <div className="grid-4 fade-up" style={{ marginTop: "24px" }}>
          <div className="stat-card card" style={{ background: "rgba(124,92,252,0.08)", borderColor: "rgba(124,92,252,0.2)" }}>
            <div className="stat-label">Total Events Tracked</div>
            <div className="stat-value" style={{ color: "var(--accent)" }}>{eventStats.length}</div>
          </div>
          <div className="stat-card card" style={{ background: "rgba(34,211,160,0.08)", borderColor: "rgba(34,211,160,0.2)" }}>
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value" style={{ color: "var(--green)", fontSize: "26px" }}>
              ₹{revenueStats.reduce((s, e) => s + Number(e.revenue || 0), 0).toLocaleString()}
            </div>
          </div>
          <div className="stat-card card" style={{ background: "rgba(96,165,250,0.08)", borderColor: "rgba(96,165,250,0.2)" }}>
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value" style={{ color: "var(--blue)" }}>
              {eventStats.reduce((s, e) => s + (e.total_bookings || 0), 0)}
            </div>
          </div>
          <div className="stat-card card" style={{ background: "rgba(192,132,252,0.08)", borderColor: "rgba(192,132,252,0.2)" }}>
            <div className="stat-label">Avg Revenue / Event</div>
            <div className="stat-value" style={{ color: "var(--accent2)", fontSize: "26px" }}>
              ₹{revenueStats.length ? Math.round(revenueStats.reduce((s, e) => s + Number(e.revenue || 0), 0) / revenueStats.length).toLocaleString() : 0}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
