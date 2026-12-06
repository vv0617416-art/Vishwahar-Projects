import { useEffect, useState } from "react";
import api from "../../services/api";

function Dashboard() {
  const [dashboard, setDashboard] = useState({
    total_organizations: 0,
    total_users: 0,
    total_events: 0,
    total_bookings: 0,
    total_revenue: 0,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await api.get("/dashboard/super-admin");

      setDashboard(response.data);
    } catch (error) {
      console.log("Super Admin Dashboard Error:", error);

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
          Super Admin Dashboard
        </h1>

        <p>
          Welcome Super Admin
        </p>
      </div>

      {/* Dashboard Cards */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(4, minmax(180px, 1fr))",
          gap: "20px",
          marginBottom: "30px",
        }}
      >
        {/* Organizations */}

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
            Total Organizations
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#2563eb",
            }}
          >
            {dashboard.total_organizations}
          </div>
        </div>

        {/* Users */}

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
            Total Users
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#7c3aed",
            }}
          >
            {dashboard.total_users}
          </div>
        </div>

        {/* Events */}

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
            Total Events
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#0891b2",
            }}
          >
            {dashboard.total_events}
          </div>
        </div>

        {/* Bookings */}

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
              color: "#ea580c",
            }}
          >
            {dashboard.total_bookings}
          </div>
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
          maxWidth: "400px",
        }}
      >
        <div
          style={{
            fontSize: "14px",
            color: "#6b7280",
            marginBottom: "10px",
          }}
        >
          Total Revenue
        </div>

        <div
          style={{
            fontSize: "32px",
            fontWeight: "700",
            color: "#16a34a",
          }}
        >
          ₹{dashboard.total_revenue}
        </div>

        <div
          style={{
            marginTop: "8px",
            fontSize: "13px",
            color: "#9ca3af",
          }}
        >
          Revenue from paid bookings
        </div>
      </div>
    </div>
  );
}

export default Dashboard;