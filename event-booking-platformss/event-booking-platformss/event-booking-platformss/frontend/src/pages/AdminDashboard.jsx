import { Link } from "react-router-dom";

const cards = [
  { icon: "📈", label: "Overview", desc: "Platform statistics and all bookings", link: "/admin-overview", color: "var(--green)", colorBg: "var(--green-bg)", btnClass: "btn-success" },
  { icon: "➕", label: "Create Event", desc: "Add new events to the platform", link: "/create-event", color: "var(--accent)", colorBg: "var(--accent-bg)", btnClass: "btn-primary" },
  { icon: "🎫", label: "Manage Events", desc: "Edit and delete existing events", link: "/admin/events", color: "var(--red)", colorBg: "var(--red-bg)", btnClass: "btn-danger" },
  { icon: "📊", label: "Analytics", desc: "Revenue and booking analytics", link: "/analytics", color: "var(--blue)", colorBg: "var(--blue-bg)", btnClass: "btn-secondary" },
];

export default function AdminDashboard() {
  return (
    <div className="page">
      <div className="fade-up" style={{ marginBottom: "36px" }}>
        <div style={{ marginBottom: "8px" }}>
          <span className="badge badge-">👑 Admin Panel</span>
        </div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Manage your event platform from one place</p>
      </div>

      <div className="grid-4">
        {cards.map(({ icon, label, desc, link, color, colorBg, btnClass }, i) => (
          <div key={label} className={`card fade-up fade-up-${i + 1}`} style={{ padding: "24px" }}>
            <div style={{
              width: "48px", height: "48px", borderRadius: "12px",
              background: colorBg,
              border: `1.5px solid ${color}30`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "22px", marginBottom: "16px",
            }}>{icon}</div>
            <h2 style={{ fontFamily: "var(--font-head)", fontSize: "16px", fontWeight: "700", marginBottom: "6px", color: "var(--text)" }}>{label}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", lineHeight: "1.5", marginBottom: "18px" }}>{desc}</p>
            <Link to={link}>
              <button className={`btn ${btnClass} btn-sm`}>Open →</button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
