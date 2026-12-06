import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => { fetchEvent(); }, []);

  const fetchEvent = async () => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/events/${id}`);
      setEvent(res.data);
    } catch { }
    finally { setLoading(false); }
  };

  const handleBooking = async () => {
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "/login"; return; }
    setBookingLoading(true);
    try {
      const bookingRes = await axios.post("http://127.0.0.1:8000/bookings/", { event_id: event.id, quantity: Number(quantity)}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const bookingId = bookingRes.data.booking.id;
      const payRes = await axios.post("http://127.0.0.1:8000/payments/create-session", { booking_id: bookingId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      window.location.href = payRes.data.checkout_url;
    } catch (err) {
      alert(err.response?.data?.detail || "Booking failed. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading event…</span></div>;
  if (!event) return (
    <div className="page" style={{ textAlign: "center", paddingTop: "80px" }}>
      <div style={{ fontSize: "48px", marginBottom: "16px" }}>😕</div>
      <h2 style={{ fontFamily: "var(--font-head)", marginBottom: "16px" }}>Event not found</h2>
      <Link to="/events"><button className="btn btn-secondary">← Back to Events</button></Link>
    </div>
  );

  const sold = event.available_tickets <= 0;
  const low = event.available_tickets <= 10 && !sold;
  const total = Number(quantity) * Number(event.ticket_price);

  return (
    <div className="page fade-up">
      {/* Back button */}
      <Link to="/events">
        <button className="btn btn-secondary btn-sm" style={{ marginBottom: "24px" }}>← Back to Events</button>
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "28px", alignItems: "start" }}>
        {/* Left column */}
        <div>
          {/* Event image */}
          <div style={{ borderRadius: "var(--radius)", overflow: "hidden", marginBottom: "24px", position: "relative", boxShadow: "var(--shadow-md)" }}>
            <img
              src={event.image || `https://picsum.photos/seed/${event.id}/900/450`}
              alt={event.title}
              style={{ width: "100%", height: "380px", objectFit: "cover", display: "block" }}
            />
            <div style={{ position: "absolute", top: "14px", left: "14px" }}>
              {sold
                ? <span className="badge badge-red">Sold Out</span>
                : low
                  ? <span className="badge badge-orange">⚡ Only {event.available_tickets} left!</span>
                  : <span className="badge badge-green">✓ Available</span>}
            </div>
          </div>

          {/* Title & description */}
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: "clamp(22px,4vw,32px)", fontWeight: "800", lineHeight: "1.2", marginBottom: "14px", color: "var(--text)" }}>
            {event.title}
          </h1>
          <p style={{ color: "var(--text-muted)", lineHeight: "1.8", fontSize: "15px", marginBottom: "24px" }}>
            {event.description}
          </p>

          {/* Info cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            {[
              { icon: "📍", label: "Location", value: event.location },
              { icon: "📅", label: "Date & Time", value: event.event_date ? new Date(event.event_date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "TBA" },
              { icon: "🎟", label: "Total Tickets", value: event.total_tickets?.toLocaleString() },
              { icon: "🎫", label: "Tickets Left", value: event.available_tickets?.toLocaleString() },
            ].map(({ icon, label, value }) => (
              <div key={label} className="card" style={{ padding: "16px 18px" }}>
                <div style={{ fontSize: "11px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>{icon} {label}</div>
                <div style={{ fontWeight: "700", fontSize: "15px", color: "var(--text)" }}>{value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Booking card */}
        <div style={{ position: "sticky", top: "80px" }}>
          <div className="card" style={{ padding: "24px" }}>
            {/* Price */}
            <div style={{ marginBottom: "20px" }}>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>Price per ticket</div>
              <div style={{ fontFamily: "var(--font-head)", fontSize: "34px", fontWeight: "800", color: "var(--accent)" }}>₹{event.ticket_price}</div>
            </div>

            <hr className="divider" />

            {/* Quantity selector */}
            <div className="input-group">
              <label className="input-label">Number of Tickets</label>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="btn btn-secondary"
                  style={{ width: "38px", height: "38px", padding: "0", justifyContent: "center", fontSize: "18px", fontWeight: "700" }}
                >−</button>
                <span style={{ fontFamily: "var(--font-head)", fontSize: "22px", fontWeight: "800", minWidth: "32px", textAlign: "center", color: "var(--text)" }}>{quantity}</span>
                <button
                  onClick={() => setQuantity(q => Math.min(event.available_tickets, q + 1))}
                  className="btn btn-secondary"
                  style={{ width: "38px", height: "38px", padding: "0", justifyContent: "center", fontSize: "18px", fontWeight: "700" }}
                >+</button>
              </div>
            </div>

            {/* Total */}
            <div style={{
              background: "var(--accent-bg)", border: "1.5px solid var(--border-hover)",
              borderRadius: "10px", padding: "14px 16px", marginBottom: "18px",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: "600" }}>Total</span>
                <span style={{ fontFamily: "var(--font-head)", fontSize: "22px", fontWeight: "800", color: "var(--accent)" }}>₹{total}</span>
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "3px" }}>
                {quantity} ticket{quantity > 1 ? "s" : ""} × ₹{event.ticket_price}
              </div>
            </div>

            {/* Book button */}
            <button
              onClick={handleBooking}
              disabled={bookingLoading || sold}
              className="btn btn-primary btn-lg"
              style={{ width: "100%", justifyContent: "center" }}
            >
              {bookingLoading ? "Processing…" : sold ? "Sold Out" : "🎟 Book Now & Pay"}
            </button>

            {!localStorage.getItem("token") && (
              <p style={{ textAlign: "center", fontSize: "12px", color: "var(--text-muted)", marginTop: "12px" }}>
                <Link to="/login" style={{ color: "var(--accent)", fontWeight: "700" }}>Login</Link> required to book
              </p>
            )}
          </div>
        </div>
      </div>

      <style>{`@media(max-width:768px){.ed-grid{grid-template-columns:1fr!important;}}`}</style>
    </div>
  );
}
