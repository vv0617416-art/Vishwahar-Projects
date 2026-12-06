import { useEffect, useState } from "react";
import api from "../../services/api";

function Dashboard() {
  const [dashboard, setDashboard] = useState({
    my_events: 0,
    total_bookings: 0,
    tickets_sold: 0,
    revenue: 0,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await api.get("/dashboard/organizer");

      setDashboard(response.data);
    } catch (error) {
      console.log("Organizer Dashboard Error:", error);

      alert(
        error.response?.data?.detail ||
          error.message ||
          "Failed to load dashboard"
      );
    }
  };

  return (
    <div>
      {/* Page Header */}

      <div style={{ marginBottom: "30px" }}>
        <h1 style={{ marginBottom: "8px" }}>
          Organizer Dashboard
        </h1>

        <p>
          Overview of your events, bookings and revenue
        </p>
      </div>

      {/* Dashboard Cards */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(4, minmax(180px, 1fr))",
          gap: "20px",
        }}
      >
        {/* My Events */}

        <div
          style={{
            background: "#ffffff",
            padding: "24px",
            borderRadius: "12px",
            border: "1px solid #e5e7eb",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              color: "#6b7280",
              marginBottom: "10px",
            }}
          >
            My Events
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#2563eb",
            }}
          >
            {dashboard.my_events}
          </div>
        </div>

        {/* Total Bookings */}

        <div
          style={{
            background: "#ffffff",
            padding: "24px",
            borderRadius: "12px",
            border: "1px solid #e5e7eb",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              color: "#6b7280",
              marginBottom: "10px",
            }}
          >
            Total Bookings
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#7c3aed",
            }}
          >
            {dashboard.total_bookings}
          </div>
        </div>

        {/* Tickets Sold */}

        <div
          style={{
            background: "#ffffff",
            padding: "24px",
            borderRadius: "12px",
            border: "1px solid #e5e7eb",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              color: "#6b7280",
              marginBottom: "10px",
            }}
          >
            Tickets Sold
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#0891b2",
            }}
          >
            {dashboard.tickets_sold}
          </div>
        </div>

        {/* Revenue */}

        <div
          style={{
            background: "#ffffff",
            padding: "24px",
            borderRadius: "12px",
            border: "1px solid #e5e7eb",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              color: "#6b7280",
              marginBottom: "10px",
            }}
          >
            Revenue
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#16a34a",
            }}
          >
            ₹{dashboard.revenue}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;