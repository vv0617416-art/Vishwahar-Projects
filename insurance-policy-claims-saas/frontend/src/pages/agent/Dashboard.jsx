import { useEffect, useState } from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function Dashboard() {
  const [dashboard, setDashboard] = useState({
    total_customers: 0,
    total_policies: 0,
    total_claims: 0,
  });

  const [error, setError] = useState("");

  // =========================
  // GET AGENT DASHBOARD
  // =========================

  const getDashboard = async () => {
    try {
      const response = await api.get(
        "/agent/dashboard"
      );

      setDashboard(response.data);
      setError("");
    } catch (error) {
      console.log(error);

      setError(
        error.response?.data?.detail ||
        "Failed to load dashboard"
      );
    }
  };

  useEffect(() => {
    getDashboard();
  }, []);

  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          {/* HEADING */}

          <div className="page-heading">
            <div>
              <h1>Agent Dashboard</h1>

              <p>
                Welcome to your agent dashboard
              </p>
            </div>
          </div>

          {/* ERROR */}

          {error && (
            <div className="error-box">
              {error}
            </div>
          )}

          {/* CARDS */}

          <div className="dashboard-cards">

            <div className="card">
              <h3>
                Total Customers
              </h3>

              <h2>
                {dashboard.total_customers}
              </h2>
            </div>

            <div className="card">
              <h3>
                Total Policies
              </h3>

              <h2>
                {dashboard.total_policies}
              </h2>
            </div>

            <div className="card">
              <h3>
                Total Claims
              </h3>

              <h2>
                {dashboard.total_claims}
              </h2>
            </div>

          </div>

        </main>

      </div>

    </div>
  );
}

export default Dashboard;