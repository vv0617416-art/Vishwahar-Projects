import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://127.0.0.1:8000/bookings/my-bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data);
    } catch { }
    finally { setLoading(false); }
  };

  const cancelBooking = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.post(`http://127.0.0.1:8000/bookings/${id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to cancel booking");
    }
  };

  const downloadTicket = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://127.0.0.1:8000/tickets/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob"
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url; a.setAttribute("download", `ticket_${id}.pdf`);
      document.body.appendChild(a); a.click(); a.remove();
    } catch {
      alert("Failed to download ticket");
    }
  };

  const statusBadge = (status) => {
    if (status === "cancelled") return <span className="badge badge-red">Cancelled</span>;
    if (status === "confirmed") return <span className="badge badge-green">✓ Confirmed</span>;
    return <span className="badge badge-blue">{status}</span>;
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading bookings…</span></div>;

  return (
    <div className="page">
      <div className="fade-up" style={{ marginBottom: "32px" }}>
        <h1 className="page-title">🎟 My Bookings</h1>
        <p className="page-subtitle">Manage your event reservations and download tickets</p>
      </div>

      {bookings.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 20px" }}>
          <div style={{ fontSize: "52px", marginBottom: "18px" }}>🎟</div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: "22px", marginBottom: "10px", color: "var(--text)" }}>No bookings yet</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>Browse events and book your first ticket!</p>
          <Link to="/events"><button className="btn btn-primary">Explore Events →</button></Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {bookings.map((b, i) => (
            <div key={b.id} className={`card fade-up fade-up-${(i % 4) + 1}`} style={{ padding: "22px 24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "14px" }}>
                {/* Left info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "var(--font-head)", fontSize: "15px", fontWeight: "700", color: "var(--text)" }}>
                      Booking #{b.id}
                    </span>
                    {statusBadge(b.status)}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "12px 20px" }}>
                    {[
                      { label: "Event", value: `#${b.event_id}` },
                      { label: "Tickets", value: `${b.quantity} ticket${b.quantity > 1 ? "s" : ""}` },
                      { label: "Amount Paid", value: `₹${b.total_price}` }
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "2px" }}>{label}</div>
                        <div style={{ fontWeight: "700", fontSize: "15px", color: "var(--text)" }}>{value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                {b.status !== "cancelled" && (
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <button onClick={() => downloadTicket(b.id)} className="btn btn-secondary btn-sm">
                      ⬇ Download Ticket
                    </button>
                    <button onClick={() => cancelBooking(b.id)} className="btn btn-danger btn-sm">
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
