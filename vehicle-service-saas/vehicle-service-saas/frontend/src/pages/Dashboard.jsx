import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Dashboard.css";

function Dashboard() {
  const [dashboard, setDashboard] = useState({
    total_users: 0,
    total_service_centers: 0,
    total_vehicles: 0,
    total_appointments: 0,
    total_work_orders: 0,
    total_spare_parts: 0,
    total_invoices: 0,
    total_payments: 0,
    total_revenue: 0,

    pending_appointments: 0,
    completed_appointments: 0,
    cancelled_appointments: 0,

    pending_work_orders: 0,
    completed_work_orders: 0,

    pending_payments: 0,
    paid_payments: 0,
    failed_payments: 0,
  });

  const [loading, setLoading] = useState(true);

  const role = localStorage.getItem("role");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await api.get("/dashboard/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setDashboard(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <h2>Loading Dashboard...</h2>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <div className="dashboard-content">

          <div className="dashboard-header">
            <div>
              <h1>Garage Dashboard</h1>
              <p>Vehicle Service & Garage Management System</p>
            </div>

            <button
              className="refresh-btn"
              onClick={fetchDashboard}
            >
              Refresh
            </button>
          </div>

          <div className="dashboard-grid">

            {role === "admin" && (
              <div className="dashboard-card revenue">
                <span className="card-icon">💰</span>
                <h3>Total Revenue</h3>
                <h2>₹{dashboard.total_revenue}</h2>
              </div>
            )}

            {role === "admin" && (
              <div className="dashboard-card">
                <span className="card-icon">👤</span>
                <h3>Users</h3>
                <h2>{dashboard.total_users}</h2>
              </div>
            )}

            {role === "admin" && (
              <div className="dashboard-card">
                <span className="card-icon">🏢</span>
                <h3>Service Centers</h3>
                <h2>{dashboard.total_service_centers}</h2>
              </div>
            )}

            {(role === "admin" ||
              role === "service_advisor" ||
              role === "mechanic" ||
              role === "customer") && (
              <div className="dashboard-card">
                <span className="card-icon">🚗</span>
                <h3>Vehicles</h3>
                <h2>{dashboard.total_vehicles}</h2>
              </div>
            )}

            {(role === "admin" ||
              role === "service_advisor" ||
              role === "customer") && (
              <div className="dashboard-card">
                <span className="card-icon">📅</span>
                <h3>Appointments</h3>
                <h2>{dashboard.total_appointments}</h2>
              </div>
            )}

            {(role === "admin" ||
              role === "service_advisor" ||
              role === "mechanic") && (
              <div className="dashboard-card">
                <span className="card-icon">🛠</span>
                <h3>Work Orders</h3>
                <h2>{dashboard.total_work_orders}</h2>
              </div>
            )}

            {role === "admin" && (
              <div className="dashboard-card">
                <span className="card-icon">⚙</span>
                <h3>Spare Parts</h3>
                <h2>{dashboard.total_spare_parts}</h2>
              </div>
            )}

            {(role === "admin" || role === "customer") && (
              <div className="dashboard-card">
                <span className="card-icon">🧾</span>
                <h3>Invoices</h3>
                <h2>{dashboard.total_invoices}</h2>
              </div>
            )}

            {(role === "admin" || role === "customer") && (
              <div className="dashboard-card">
                <span className="card-icon">💳</span>
                <h3>Payments</h3>
                <h2>{dashboard.total_payments}</h2>
              </div>
            )}

            {(role === "admin" || role === "service_advisor") && (
              <div className="dashboard-card pending">
                <span className="card-icon">⏳</span>
                <h3>Pending Appointments</h3>
                <h2>{dashboard.pending_appointments}</h2>
              </div>
            )}

            {(role === "admin" ||
              role === "service_advisor" ||
              role === "mechanic") && (
              <div className="dashboard-card pending">
                <span className="card-icon">🔧</span>
                <h3>Pending Work Orders</h3>
                <h2>{dashboard.pending_work_orders}</h2>
              </div>
            )}

            {role === "admin" && (
              <div className="dashboard-card pending">
                <span className="card-icon">💸</span>
                <h3>Pending Payments</h3>
                <h2>{dashboard.pending_payments}</h2>
              </div>
            )}

            {(role === "admin" || role === "service_advisor") && (
              <div className="dashboard-card success">
                <span className="card-icon">✅</span>
                <h3>Completed Appointments</h3>
                <h2>{dashboard.completed_appointments}</h2>
              </div>
            )}

            {(role === "admin" || role === "service_advisor") && (
              <div className="dashboard-card danger">
                <span className="card-icon">❌</span>
                <h3>Cancelled Appointments</h3>
                <h2>{dashboard.cancelled_appointments}</h2>
              </div>
            )}

            {(role === "admin" ||
              role === "service_advisor" ||
              role === "mechanic") && (
              <div className="dashboard-card success">
                <span className="card-icon">🏁</span>
                <h3>Completed Work Orders</h3>
                <h2>{dashboard.completed_work_orders}</h2>
              </div>
            )}

            {role === "admin" && (
              <div className="dashboard-card success">
                <span className="card-icon">💵</span>
                <h3>Paid Payments</h3>
                <h2>{dashboard.paid_payments}</h2>
              </div>
            )}

            {role === "admin" && (
              <div className="dashboard-card danger">
                <span className="card-icon">⚠️</span>
                <h3>Failed Payments</h3>
                <h2>{dashboard.failed_payments}</h2>
              </div>
            )}

          </div>

          {role === "admin" && (
            <div className="summary-section">

              <div className="summary-card">
                <h3>📊 System Overview</h3>

                <div className="summary-row">
                  <span>Total Users</span>
                  <strong>{dashboard.total_users}</strong>
                </div>

                <div className="summary-row">
                  <span>Total Vehicles</span>
                  <strong>{dashboard.total_vehicles}</strong>
                </div>

                <div className="summary-row">
                  <span>Total Work Orders</span>
                  <strong>{dashboard.total_work_orders}</strong>
                </div>

                <div className="summary-row">
                  <span>Total Revenue</span>
                  <strong>₹{dashboard.total_revenue}</strong>
                </div>
              </div>

              <div className="summary-card">
                <h3>⚠ Pending Summary</h3>

                <div className="summary-row">
                  <span>Appointments</span>
                  <strong>{dashboard.pending_appointments}</strong>
                </div>

                <div className="summary-row">
                  <span>Work Orders</span>
                  <strong>{dashboard.pending_work_orders}</strong>
                </div>

                <div className="summary-row">
                  <span>Payments</span>
                  <strong>{dashboard.pending_payments}</strong>
                </div>
              </div>

              <div className="summary-card">
                <h3>✅ Completed Summary</h3>

                <div className="summary-row">
                  <span>Completed Appointments</span>
                  <strong>{dashboard.completed_appointments}</strong>
                </div>

                <div className="summary-row">
                  <span>Completed Work Orders</span>
                  <strong>{dashboard.completed_work_orders}</strong>
                </div>

                <div className="summary-row">
                  <span>Paid Payments</span>
                  <strong>{dashboard.paid_payments}</strong>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </>
  );
}

export default Dashboard;