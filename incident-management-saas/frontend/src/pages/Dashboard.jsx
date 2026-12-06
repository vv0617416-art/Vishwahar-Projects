
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  RefreshCw,
  ShieldAlert,
  Plus,
  ArrowUpRight,
  Activity,
} from "lucide-react";
import api from "../api/client";

const initialSummary = {
  total_incidents: 0,
  open_incidents: 0,
  resolved_incidents: 0,
  critical_incidents: 0,
};

function getErrorMessage(error) {
  const detail = error?.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return error?.message || "Unable to load dashboard data.";
}

function getArray(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function getIncidentId(incident) {
  return incident?.id ?? incident?.incident_id;
}

function getCategory(incident) {
  return (
    incident?.category ??
    incident?.category_name ??
    incident?.incident_category?.name ??
    incident?.category?.name ??
    "—"
  );
}

function getPriority(incident) {
  return incident?.priority ?? incident?.priority_name ?? "—";
}

function getStatus(incident) {
  return incident?.status ?? "—";
}

function formatStatus(value) {
  return String(value || "UNKNOWN").replaceAll("_", " ");
}

function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString() : "0";
}

export default function Dashboard() {
  const [summary, setSummary] = useState(initialSummary);
  const [slaReport, setSlaReport] = useState(null);
  const [recentIncidents, setRecentIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [apiErrors, setApiErrors] = useState([]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    setApiErrors([]);

    const endpoints = [
      {
        name: "Dashboard Summary",
        url: "/dashboard/summary",
      },
      {
        name: "SLA Report",
        url: "/dashboard/sla-report",
      },
      {
        name: "Recent Incidents",
        url: "/dashboard/recent-incidents",
      },
    ];

    try {
      const results = await Promise.allSettled(
        endpoints.map((endpoint) => api.get(endpoint.url))
      );

      const failures = [];

      results.forEach((result, index) => {
        const endpoint = endpoints[index];

        if (result.status === "fulfilled") {
          console.log(
            `[Dashboard] ${endpoint.name} success:`,
            result.value.data
          );
        } else {
          const reason = result.reason;

          const failure = {
            name: endpoint.name,
            url: endpoint.url,
            status: reason?.response?.status ?? "Network error",
            message: getErrorMessage(reason),
          };

          failures.push(failure);

          console.error(
            `[Dashboard] ${endpoint.name} failed:`,
            failure.status,
            reason?.response?.data || reason?.message
          );
        }
      });

      const [summaryResult, slaResult, recentResult] = results;

      if (summaryResult.status === "fulfilled") {
        const data = summaryResult.value.data;

        setSummary({
          total_incidents: data?.total_incidents ?? 0,
          open_incidents: data?.open_incidents ?? 0,
          resolved_incidents: data?.resolved_incidents ?? 0,
          critical_incidents: data?.critical_incidents ?? 0,
        });
      } else {
        setSummary(initialSummary);
      }

      if (slaResult.status === "fulfilled") {
        setSlaReport(slaResult.value.data);
      } else {
        setSlaReport(null);
      }

      if (recentResult.status === "fulfilled") {
        const data = recentResult.value.data;
        setRecentIncidents(getArray(data, "incidents"));
      } else {
        setRecentIncidents([]);
      }

      setApiErrors(failures);

      if (failures.length === endpoints.length) {
        setError("Dashboard data could not be loaded. Check your login and API permissions.");
      } else if (failures.length > 0) {
        setError("Some dashboard information could not be loaded.");
      }
    } catch (err) {
      console.error("[Dashboard] Unexpected error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const cards = [
    {
      label: "Total Incidents",
      value: summary.total_incidents,
      icon: AlertCircle,
      color: "#2563eb",
      background: "#eff6ff",
    },
    {
      label: "Open Incidents",
      value: summary.open_incidents,
      icon: Clock3,
      color: "#d97706",
      background: "#fffbeb",
    },
    {
      label: "Resolved Incidents",
      value: summary.resolved_incidents,
      icon: CheckCircle2,
      color: "#059669",
      background: "#ecfdf5",
    },
    {
      label: "Critical Incidents",
      value: summary.critical_incidents,
      icon: ShieldAlert,
      color: "#dc2626",
      background: "#fef2f2",
    },
  ];

  return (
    <main style={styles.page}>
      <div style={styles.header}>
        <div>
          <p style={styles.eyebrow}>INCIDENT MANAGEMENT</p>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.subtitle}>
            Monitor incidents and service performance.
          </p>
        </div>

        <div style={styles.actions}>
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            style={styles.secondaryButton}
          >
            <RefreshCw size={16} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <Link to="/incidents/new" style={styles.primaryButton}>
            <Plus size={17} />
            Create Incident
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" style={styles.warning}>
          <div>
            <strong>Dashboard notice</strong>
            <p style={styles.warningText}>{error}</p>

            {apiErrors.length > 0 && (
              <ul style={styles.errorList}>
                {apiErrors.map((item) => (
                  <li key={item.url}>
                    <strong>{item.name}:</strong> {item.status} — {item.message}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            style={styles.retryButton}
          >
            Retry
          </button>
        </div>
      )}

      <section style={styles.grid}>
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article key={card.label} style={styles.card}>
              <div
                style={{
                  ...styles.iconBox,
                  background: card.background,
                  color: card.color,
                }}
              >
                <Icon size={21} />
              </div>

              <p style={styles.cardLabel}>{card.label}</p>

              <h2 style={styles.cardValue}>
                {loading ? "..." : formatNumber(card.value)}
              </h2>
            </article>
          );
        })}
      </section>

      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Recent Incidents</h2>
            <p style={styles.sectionSubtitle}>
              Latest incidents available to your account.
            </p>
          </div>

          <Link to="/incidents" style={styles.textLink}>
            View all <ArrowUpRight size={15} />
          </Link>
        </div>

        {loading ? (
          <p style={styles.empty}>Loading incidents...</p>
        ) : recentIncidents.length === 0 ? (
          <p style={styles.empty}>
            {apiErrors.some((item) => item.url === "/dashboard/recent-incidents")
              ? "Recent incidents could not be loaded. Check the API error above."
              : "No recent incidents found for this account."}
          </p>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Incident</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Priority</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>

              <tbody>
                {recentIncidents.map((incident, index) => {
                  const id = getIncidentId(incident);
                  const priority = getPriority(incident);
                  const status = getStatus(incident);

                  return (
                    <tr key={id ?? index}>
                      <td style={styles.td}>
                        <strong>#{id ?? "—"}</strong>
                        <div style={styles.incidentTitle}>
                          {incident.title || "Untitled incident"}
                        </div>
                      </td>

                      <td style={styles.td}>{getCategory(incident)}</td>

                      <td style={styles.td}>
                        <span style={getPriorityStyle(priority)}>
                          {priority}
                        </span>
                      </td>

                      <td style={styles.td}>
                        <span style={styles.status}>
                          {formatStatus(status)}
                        </span>
                      </td>

                      <td style={styles.td}>
                        {id != null ? (
                          <Link
                            to={`/incidents/${id}`}
                            style={styles.textLink}
                          >
                            Open
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>SLA Report</h2>
            <p style={styles.sectionSubtitle}>
              Service-level performance returned by the API.
            </p>
          </div>

          <Activity size={20} color="#2563eb" />
        </div>

        {loading ? (
          <p style={styles.empty}>Loading SLA report...</p>
        ) : slaReport !== null ? (
          <pre style={styles.report}>
            {JSON.stringify(slaReport, null, 2)}
          </pre>
        ) : (
          <p style={styles.empty}>
            SLA report is unavailable for this account.
          </p>
        )}
      </section>
    </main>
  );
}

function getPriorityStyle(priority) {
  const value = String(priority || "").toLowerCase();

  let background = "#f1f5f9";
  let color = "#475569";

  if (value === "critical") {
    background = "#fef2f2";
    color = "#b91c1c";
  } else if (value === "high") {
    background = "#fff7ed";
    color = "#c2410c";
  } else if (value === "urgent") {
    background = "#ffedd5";
    color = "#9a3412";
  } else if (value === "medium") {
    background = "#fefce8";
    color = "#854d0e";
  } else if (value === "low") {
    background = "#ecfdf5";
    color = "#047857";
  }

  return {
    display: "inline-block",
    padding: "5px 8px",
    borderRadius: "6px",
    background,
    color,
    fontSize: "11px",
    fontWeight: 700,
  };
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "32px",
    background: "#f8fafc",
    fontFamily: "Inter, Arial, sans-serif",
    boxSizing: "border-box",
    color: "#0f172a",
  },
  header: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "28px",
  },
  eyebrow: {
    margin: "0 0 8px",
    color: "#2563eb",
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "1.5px",
  },
  title: {
    margin: 0,
    fontSize: "30px",
    fontWeight: 800,
  },
  subtitle: {
    margin: "8px 0 0",
    color: "#64748b",
    fontSize: "14px",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "10px",
  },
  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "11px 15px",
    borderRadius: "8px",
    background: "#2563eb",
    color: "#fff",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: 700,
  },
  secondaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "10px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#fff",
    color: "#334155",
    cursor: "pointer",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "18px",
    marginBottom: "26px",
  },
  card: {
    padding: "22px",
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
  },
  iconBox: {
    width: "42px",
    height: "42px",
    display: "grid",
    placeItems: "center",
    borderRadius: "10px",
    marginBottom: "18px",
  },
  cardLabel: {
    margin: "0 0 8px",
    color: "#64748b",
    fontSize: "13px",
  },
  cardValue: {
    margin: 0,
    fontSize: "30px",
    fontWeight: 800,
  },
  section: {
    marginBottom: "24px",
    padding: "22px",
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "18px",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 750,
  },
  sectionSubtitle: {
    margin: "7px 0 0",
    color: "#64748b",
    fontSize: "13px",
  },
  textLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    color: "#2563eb",
    textDecoration: "none",
    fontWeight: 700,
    fontSize: "13px",
  },
  empty: {
    padding: "22px 0",
    color: "#64748b",
    textAlign: "center",
    fontSize: "14px",
  },
  warning: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
    marginBottom: "20px",
    padding: "14px",
    border: "1px solid #fde68a",
    borderRadius: "8px",
    background: "#fffbeb",
    color: "#92400e",
    fontSize: "13px",
  },
  warningText: {
    margin: "6px 0",
  },
  errorList: {
    paddingLeft: "20px",
    lineHeight: 1.8,
    overflowWrap: "anywhere",
  },
  retryButton: {
    border: "none",
    background: "transparent",
    color: "#1d4ed8",
    fontWeight: 700,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: "13px",
  },
  th: {
    padding: "12px",
    borderBottom: "1px solid #e2e8f0",
    color: "#64748b",
    fontWeight: 700,
    whiteSpace: "nowrap",
  },
  td: {
    padding: "14px 12px",
    borderBottom: "1px solid #f1f5f9",
    color: "#334155",
    whiteSpace: "nowrap",
  },
  incidentTitle: {
    marginTop: "5px",
    color: "#64748b",
    fontSize: "12px",
  },
  status: {
    display: "inline-block",
    padding: "5px 8px",
    borderRadius: "6px",
    background: "#f1f5f9",
    color: "#475569",
    fontSize: "11px",
    fontWeight: 700,
  },
  report: {
    margin: "16px 0 0",
    padding: "16px",
    borderRadius: "8px",
    background: "#f8fafc",
    color: "#334155",
    fontSize: "12px",
    overflowX: "auto",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },
};
