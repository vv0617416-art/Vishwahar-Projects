import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import PropertiesPage from "./PropertiesPage";
import BookingsPage from "./BookingsPage";
import LeasesPage from "./LeasesPage";
import PaymentsPage from "./PaymentsPage";
import AnalyticsPage from "./AnalyticsPage";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";

  const [page, setPage] = useState(isAdmin ? "analytics" : "properties");

  const tenantNav = [
    { id: "properties", label: "🏠 Properties" },
    { id: "bookings",   label: "📋 My Bookings" },
    { id: "leases",     label: "📝 My Leases" },
    { id: "payments",   label: "💳 Payments" },
  ];

  const adminNav = [
    { id: "analytics",  label: "📊 Dashboard" },
    { id: "properties", label: "🏠 Properties" },
    { id: "bookings",   label: "📋 Bookings" },
    { id: "leases",     label: "📝 Leases" },
    { id: "payments",   label: "💳 Payments" },
  ];

  const nav = isAdmin ? adminNav : tenantNav;

  const renderPage = () => {
    switch (page) {
      case "analytics":  return <AnalyticsPage />;
      case "properties": return <PropertiesPage />;
      case "bookings":   return <BookingsPage />;
      case "leases":     return <LeasesPage />;
      case "payments":   return <PaymentsPage />;
      default:           return null;
    }
  };

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-title">
          Rental Platform
          <span>Property Management</span>
        </div>

        <nav className="sidebar-nav">
          {nav.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "active" : ""}
              onClick={() => setPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-email">{user?.email}</div>
          <div className="user-role">{user?.role}</div>
          <button onClick={logout}>Logout</button>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}
