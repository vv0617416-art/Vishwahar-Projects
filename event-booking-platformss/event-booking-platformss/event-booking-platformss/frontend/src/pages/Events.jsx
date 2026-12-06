import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function EventCard({ event, index }) {
  const sold = event.available_tickets <= 0;
  const low = event.available_tickets <= 10 && !sold;

  return (
    <div
      className={`card fade-up fade-up-${(index % 4) + 1}`}
      style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "var(--shadow-hover)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
    >
      {/* Image */}
      <div style={{ position: "relative", overflow: "hidden" }}>
        <img
          src={event.image || `https://picsum.photos/seed/${event.id}/600/300`}
          alt={event.title}
          style={{ width: "100%", height: "190px", objectFit: "cover", display: "block" }}
        />
        <div style={{ position: "absolute", top: "12px", right: "12px" }}>
          {sold
            ? <span className="badge badge-red">Sold Out</span>
            : low
              ? <span className="badge badge-orange">Few Left</span>
              : <span className="badge badge-green">Available</span>}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column" }}>
        <h2 style={{
          fontFamily: "var(--font-head)", fontSize: "17px", fontWeight: "700",
          marginBottom: "8px", lineHeight: "1.3", color: "var(--text)",
        }}>
          {event.title}
        </h2>
        <p style={{
          color: "var(--text-muted)", fontSize: "13px", lineHeight: "1.6",
          marginBottom: "14px", flex: 1,
          display: "-webkit-box", WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {event.description}
        </p>

        {/* Info */}
        <div style={{ display: "flex", flexDirection: "column", gap: "5px", marginBottom: "16px", fontSize: "13px", color: "var(--text-muted)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            📍 <span>{event.location}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            📅 <span>{event.event_date ? new Date(event.event_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "TBA"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            🎟 <span>{event.available_tickets} tickets remaining</span>
          </div>
        </div>

        {/* Price + CTA */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          paddingTop: "14px", borderTop: "1px solid var(--border)",
        }}>
          <div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.04em" }}>From</div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: "20px", fontWeight: "800", color: "var(--accent)" }}>
              ₹{event.ticket_price}
            </div>
          </div>
          <Link to={`/events/${event.id}`}>
            <button className="btn btn-primary btn-sm">View Details →</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Events() {
  const [events, setEvents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => { fetchEvents(); }, []);
  useEffect(() => { filterEvents(); }, [search, location, maxPrice, events]);

  const fetchEvents = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/events/");
      setEvents(res.data); setFiltered(res.data);
    } catch { }
    finally { setLoading(false); }
  };

  const filterEvents = () => {
    let f = [...events];
    if (search) f = f.filter(e => e.title.toLowerCase().includes(search.toLowerCase()));
    if (location) f = f.filter(e => e.location.toLowerCase().includes(location.toLowerCase()));
    if (maxPrice) f = f.filter(e => e.ticket_price <= Number(maxPrice));
    setFiltered(f);
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner" />
      <span>Loading events…</span>
    </div>
  );

  return (
    <div className="page">
      {/* Header */}
      <div className="fade-up" style={{ marginBottom: "32px" }}>
        <h1 className="page-title">🎉 Upcoming Events</h1>
        <p className="page-subtitle">Discover and book the best events near you</p>

        {/* Filter bar */}
        <div style={{
          display: "flex", gap: "10px", flexWrap: "wrap",
          background: "var(--bg2)", border: "1.5px solid var(--border)",
          borderRadius: "12px", padding: "14px 16px", marginTop: "20px",
          boxShadow: "var(--shadow)",
        }}>
          <input className="input" type="text" placeholder="🔍  Search events…"
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ flex: "2", minWidth: "200px" }} />
          <input className="input" type="text" placeholder="📍  City or location"
            value={location} onChange={e => setLocation(e.target.value)}
            style={{ flex: "1", minWidth: "150px" }} />
          <input className="input" type="number" placeholder="₹  Max price"
            value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
            style={{ width: "130px" }} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 20px", color: "var(--text-muted)" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔍</div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: "20px", marginBottom: "8px", color: "var(--text)" }}>No events found</h2>
          <p>Try changing your search filters</p>
        </div>
      ) : (
        <>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "16px" }}>
            Showing <strong>{filtered.length}</strong> event{filtered.length !== 1 ? "s" : ""}
          </p>
          <div className="grid-3">
            {filtered.map((event, i) => <EventCard key={event.id} event={event} index={i} />)}
          </div>
        </>
      )}
    </div>
  );
}
