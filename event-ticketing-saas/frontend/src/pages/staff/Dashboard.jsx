import { useEffect, useState } from "react";
import api from "../../services/api";

function Dashboard() {
  const [dashboard, setDashboard] = useState({
    assigned_events: 0,
    tickets_scanned: 0,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await api.get("/dashboard/staff");

      setDashboard(response.data);
    } catch (error) {
      console.log("Staff Dashboard Error:", error);

      alert(
        error.response?.data?.detail ||
          error.message ||
          "Failed to load dashboard"
      );
    }
  };

  return (
    <div>
      <h1>Staff Dashboard</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(2, minmax(200px, 1fr))",
          gap: "20px",
          maxWidth: "700px",
        }}
      >
        {/* Assigned Events */}

        <div
          style={{
            background: "#ffffff",
            padding: "24px",
            borderRadius: "12px",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.06)",
            border: "1px solid #e5e7eb",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              color: "#6b7280",
              marginBottom: "10px",
            }}
          >
            Assigned Events
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#2563eb",
            }}
          >
            {dashboard.assigned_events}
          </div>
        </div>

        {/* Tickets Scanned */}

        <div
          style={{
            background: "#ffffff",
            padding: "24px",
            borderRadius: "12px",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.06)",
            border: "1px solid #e5e7eb",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              color: "#6b7280",
              marginBottom: "10px",
            }}
          >
            Tickets Scanned
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#16a34a",
            }}
          >
            {dashboard.tickets_scanned}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;