import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/client";

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadIncidents(showToast = false) {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/incidents");
      const data = response.data;

      const incidentList = Array.isArray(data)
        ? data
        : data?.incidents || data?.items || [];

      setIncidents(incidentList);

      if (showToast) {
        toast.success("Incidents refreshed successfully!");
      }
    } catch (err) {
      console.error(
        "Load incidents error:",
        err.response?.status,
        err.response?.data || err.message
      );

      const detail = err.response?.data?.detail;

      const message =
        typeof detail === "string"
          ? detail
          : "Unable to load incidents. Please check your login and backend.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIncidents();
  }, []);

  const filteredIncidents = useMemo(() => {
    const term = search.trim().toLowerCase();

    return incidents.filter((incident) => {
      const matchesSearch =
        !term ||
        String(incident.id ?? incident.incident_id ?? "").includes(term) ||
        (incident.title || "").toLowerCase().includes(term) ||
        (incident.description || "").toLowerCase().includes(term) ||
        (incident.category || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "ALL" ||
        incident.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        incident.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [incidents, search, statusFilter, priorityFilter]);

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.eyebrow}>WORKSPACE</p>
          <h1 style={styles.title}>Incidents</h1>
          <p style={styles.subtitle}>
            Track, search and manage reported incidents.
          </p>
        </div>

        <div style={styles.actions}>
          <button
            type="button"
            onClick={() => loadIncidents(true)}
            disabled={loading}
            style={{
              ...styles.refreshButton,
              opacity: loading ? 0.65 : 1,
              cursor: loading ? "wait" : "pointer",
            }}
          >
            <RefreshCw size={16} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <Link to="/incidents/new" style={styles.createButton}>
            <Plus size={17} />
            Create Incident
          </Link>
        </div>
      </header>

      <section style={styles.panel}>
        <div style={styles.filters}>
          <div style={styles.searchBox}>
            <Search size={18} color="#64748b" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search incidents..."
              aria-label="Search incidents"
              style={styles.searchInput}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
            style={styles.select}
          >
            <option value="ALL">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="PENDING">Pending</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            aria-label="Filter by priority"
            style={styles.select}
          >
            <option value="ALL">All priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>

        {error && (
          <div role="alert" style={styles.error}>
            <AlertCircle size={18} />
            <span>{error}</span>

            <button
              type="button"
              onClick={() => loadIncidents(true)}
              style={styles.retryButton}
            >
              Retry
            </button>
          </div>
        )}

        <div style={styles.resultInfo}>
          Showing {filteredIncidents.length} of {incidents.length} incidents
        </div>

        {loading ? (
          <p style={styles.empty}>Loading incidents...</p>
        ) : filteredIncidents.length === 0 ? (
          <div style={styles.emptyState}>
            <AlertCircle size={30} color="#94a3b8" />

            <h3 style={styles.emptyTitle}>No incidents found</h3>

            <p style={styles.subtitle}>
              Try another filter or create a new incident.
            </p>

            <Link to="/incidents/new" style={styles.createButton}>
              <Plus size={16} />
              Create Incident
            </Link>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Incident</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Priority</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Service</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredIncidents.map((incident, index) => {
                  const id = incident.id ?? incident.incident_id;

                  return (
                    <tr key={id ?? index}>
                      <td style={styles.td}>
                        <strong>#{id ?? "—"}</strong>

                        <div style={styles.incidentTitle}>
                          {incident.title || "Untitled incident"}
                        </div>
                      </td>

                      <td style={styles.td}>
                        {incident.category || "—"}
                      </td>

                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            ...priorityStyle(incident.priority),
                          }}
                        >
                          {incident.priority || "—"}
                        </span>
                      </td>

                      <td style={styles.td}>
                        <span style={styles.statusBadge}>
                          {incident.status || "—"}
                        </span>
                      </td>

                      <td style={styles.td}>
                        {incident.affected_service || "—"}
                      </td>

                      <td style={styles.td}>
                        {id != null ? (
                          <Link
                            to={`/incidents/${id}`}
                            style={styles.viewLink}
                          >
                            View details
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
    </main>
  );
}

function priorityStyle(priority) {
  switch (priority) {
    case "Critical":
      return { background: "#fee2e2", color: "#b91c1c" };

    case "Urgent":
      return { background: "#ffedd5", color: "#c2410c" };

    case "High":
      return { background: "#fef3c7", color: "#92400e" };

    case "Medium":
      return { background: "#dbeafe", color: "#1d4ed8" };

    case "Low":
      return { background: "#dcfce7", color: "#166534" };

    default:
      return { background: "#f1f5f9", color: "#475569" };
  }
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "32px",
    background: "#f8fafc",
    fontFamily: "Inter, Arial, sans-serif",
    color: "#0f172a",
    boxSizing: "border-box",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "18px",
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
    color: "#64748b",
    fontSize: "13px",
    marginTop: "7px",
  },

  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
  },

  refreshButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#fff",
    cursor: "pointer",
  },

  createButton: {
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

  panel: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "22px",
  },

  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "20px",
  },

  searchBox: {
    flex: "1 1 230px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "0 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
  },

  searchInput: {
    width: "100%",
    minWidth: 0,
    padding: "11px 0",
    border: "none",
    outline: "none",
    fontSize: "13px",
  },

  select: {
    padding: "11px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#fff",
    color: "#334155",
    fontSize: "13px",
  },

  resultInfo: {
    marginBottom: "10px",
    color: "#64748b",
    fontSize: "12px",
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
    padding: "13px 12px",
    borderBottom: "1px solid #e2e8f0",
    color: "#64748b",
    whiteSpace: "nowrap",
    fontWeight: 700,
  },

  td: {
    padding: "15px 12px",
    borderBottom: "1px solid #f1f5f9",
    color: "#334155",
    whiteSpace: "nowrap",
  },

  incidentTitle: {
    marginTop: "5px",
    color: "#64748b",
    fontSize: "12px",
  },

  badge: {
    display: "inline-block",
    padding: "5px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: 700,
  },

  statusBadge: {
    display: "inline-block",
    padding: "5px 8px",
    borderRadius: "6px",
    background: "#f1f5f9",
    color: "#475569",
    fontSize: "11px",
    fontWeight: 700,
  },

  viewLink: {
    color: "#2563eb",
    textDecoration: "none",
    fontWeight: 700,
    fontSize: "12px",
  },

  error: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
    marginBottom: "16px",
    padding: "12px",
    background: "#fef2f2",
    color: "#b91c1c",
    borderRadius: "8px",
    fontSize: "13px",
  },

  retryButton: {
    marginLeft: "auto",
    border: "none",
    background: "transparent",
    color: "#2563eb",
    cursor: "pointer",
    fontWeight: 700,
  },

  empty: {
    padding: "28px",
    textAlign: "center",
    color: "#64748b",
  },

  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    padding: "36px 12px",
    textAlign: "center",
  },

  emptyTitle: {
    margin: "6px 0 0",
    fontSize: "17px",
  },
};