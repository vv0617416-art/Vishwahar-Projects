import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const role = localStorage.getItem("role");
  const location = useLocation();

  const linkStyle = (path) => ({
    display: "block",
    padding: "12px 14px",
    marginBottom: "8px",
    borderRadius: "8px",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "500",
    color:
      location.pathname === path
        ? "#ffffff"
        : "#374151",
    background:
      location.pathname === path
        ? "#2563eb"
        : "transparent",
    transition: "all 0.2s ease",
  });

  return (
    <div
      style={{
        width: "230px",
        minHeight: "calc(100vh - 70px)",
        background: "#ffffff",
        borderRight: "1px solid #e5e7eb",
        padding: "24px 16px",
        boxSizing: "border-box",
        flexShrink: 0,
      }}
    >
      {/* Sidebar Header */}

      <div
        style={{
          fontSize: "12px",
          fontWeight: "700",
          color: "#9ca3af",
          textTransform: "uppercase",
          letterSpacing: "1px",
          padding: "0 14px",
          marginBottom: "18px",
        }}
      >
        Menu
      </div>

      {/* ==============================
          Super Admin
      ============================== */}

      {role === "super_admin" && (
        <>
          <Link
            to="/super-admin/dashboard"
            style={linkStyle(
              "/super-admin/dashboard"
            )}
          >
            📊 Dashboard
          </Link>

          <Link
            to="/organizations"
            style={linkStyle(
              "/organizations"
            )}
          >
            🏢 Organizations
          </Link>

          {/* Subscription Plans */}

          <Link
            to="/subscription-plans"
            style={linkStyle(
              "/subscription-plans"
            )}
          >
            💎 Subscription Plans
          </Link>
        </>
      )}

      {/* ==============================
          Organizer
      ============================== */}

      {role === "organizer" && (
        <>
          <Link
            to="/organizer/dashboard"
            style={linkStyle(
              "/organizer/dashboard"
            )}
          >
            📊 Dashboard
          </Link>

          <Link
            to="/events"
            style={linkStyle("/events")}
          >
            🎫 Events
          </Link>

          <Link
            to="/ticket-types"
            style={linkStyle(
              "/ticket-types"
            )}
          >
            🎟️ Ticket Types
          </Link>

          <Link
            to="/event-staff"
            style={linkStyle(
              "/event-staff"
            )}
          >
            👥 Event Staff
          </Link>

          {/* Subscription */}

          <Link
            to="/subscription"
            style={linkStyle(
              "/subscription"
            )}
          >
            💎 Subscription
          </Link>
        </>
      )}

      {/* ==============================
          Customer
      ============================== */}

      {role === "customer" && (
        <>
          <Link
            to="/customer/dashboard"
            style={linkStyle(
              "/customer/dashboard"
            )}
          >
            📊 Dashboard
          </Link>

          <Link
            to="/customer/events"
            style={linkStyle(
              "/customer/events"
            )}
          >
            🎫 Events
          </Link>

          <Link
            to="/bookings"
            style={linkStyle("/bookings")}
          >
            📋 Bookings
          </Link>

          <Link
            to="/payments"
            style={linkStyle("/payments")}
          >
            💳 Payments
          </Link>

          <Link
            to="/tickets"
            style={linkStyle("/tickets")}
          >
            🎟️ Tickets
          </Link>
        </>
      )}

      {/* ==============================
          Staff
      ============================== */}

      {role === "staff" && (
        <>
          <Link
            to="/staff/dashboard"
            style={linkStyle(
              "/staff/dashboard"
            )}
          >
            📊 Dashboard
          </Link>

          <Link
            to="/scan-ticket"
            style={linkStyle(
              "/scan-ticket"
            )}
          >
            📷 Scan Ticket
          </Link>
        </>
      )}
    </div>
  );
}

export default Sidebar;