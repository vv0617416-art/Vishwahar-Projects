import { useEffect, useState } from "react";
import api from "../../services/api";

function Dashboard() {
  const [dashboard, setDashboard] = useState({
    total_bookings: 0,
    active_tickets: 0,
    used_tickets: 0,
    total_spent: 0,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await api.get("/dashboard/customer");

      setDashboard(response.data);
    } catch (error) {
      console.log("Customer Dashboard Error:", error);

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
          Customer Dashboard
        </h1>

        <p>
          Overview of your bookings, tickets and payments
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
              color: "#2563eb",
            }}
          >
            {dashboard.total_bookings}
          </div>
        </div>

        {/* Active Tickets */}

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
            Active Tickets
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#16a34a",
            }}
          >
            {dashboard.active_tickets}
          </div>
        </div>

        {/* Used Tickets */}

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
            Used Tickets
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#f59e0b",
            }}
          >
            {dashboard.used_tickets}
          </div>
        </div>

        {/* Total Spent */}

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
            Total Spent
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#7c3aed",
            }}
          >
            ₹{dashboard.total_spent}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;