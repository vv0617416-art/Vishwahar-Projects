import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

const MONTHS = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                 "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function AnalyticsPage() {
  const { token, user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [s, m] = await Promise.all([
          apiFetch("/analytics/summary", { token }),
          apiFetch("/analytics/monthly-revenue", { token }),
        ]);
        setSummary(s);
        setMonthly(m);
      } catch (err) {
        setMsg(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (msg) return <div className="msg msg-error">{msg}</div>;

  const maxRev = monthly.length ? Math.max(...monthly.map((m) => m.revenue)) : 1;

  return (
    <div>
      <div className="page-title">Dashboard</div>
      <div className="page-sub">Welcome, {user?.email}</div>

      {/* Stat Cards */}
      {summary && (
        <div className="stat-row">
          <div className="stat-box">
            <div className="stat-label">🏠 Total Properties</div>
            <div className="stat-value">{summary.total_properties}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">📋 Total Bookings</div>
            <div className="stat-value">{summary.total_bookings}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">💰 Total Revenue</div>
            <div className="stat-value">₹{Number(summary.total_revenue).toLocaleString()}</div>
          </div>
        </div>
      )}

      {/* Monthly Revenue Chart */}
      <div className="card">
        <h3>Monthly Revenue</h3>
        {monthly.length === 0 ? (
          <div className="empty" style={{ padding: "20px 0" }}>
            No revenue data yet.
          </div>
        ) : (
          <div className="bar-chart">
            {monthly.map((row) => (
              <div className="bar-col" key={row.month}>
                <div className="bar-rev">₹{(row.revenue / 1000).toFixed(0)}k</div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      height: `${Math.max(4, (row.revenue / maxRev) * 100)}%`,
                    }}
                  />
                </div>
                <div className="bar-month">{MONTHS[row.month]}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
