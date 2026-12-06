
import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Tag, Flag, RefreshCw } from "lucide-react";
import api from "../api/client";

export default function Settings() {
  const [categories, setCategories] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSettings = async () => {
    setLoading(true);
    setError("");

    try {
      const [categoryResponse, priorityResponse] = await Promise.all([
        api.get("/incident-settings/categories"),
        api.get("/incident-settings/priorities"),
      ]);

      const normalize = (data, key) =>
        Array.isArray(data)
          ? data
          : data?.[key] ?? data?.items ?? data?.data ?? [];

      setCategories(normalize(categoryResponse.data, "categories"));
      setPriorities(normalize(priorityResponse.data, "priorities"));
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load incident settings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const getLabel = (item) =>
    typeof item === "string"
      ? item
      : item.name || item.category || item.priority || item.title || "Unnamed";

  const renderItems = (items) =>
    items.length === 0 ? (
      <p style={styles.empty}>No items configured.</p>
    ) : (
      <div style={styles.list}>
        {items.map((item, index) => (
          <div
            key={item.id ?? item.name ?? item.category ?? item.priority ?? index}
            style={styles.item}
          >
            <span style={styles.itemName}>{getLabel(item)}</span>
            <span
              style={{
                ...styles.badge,
                background:
                  item.is_active === false ? "#f1f5f9" : "#dcfce7",
                color:
                  item.is_active === false ? "#64748b" : "#166534",
              }}
            >
              {item.is_active === false ? "Inactive" : "Configured"}
            </span>
          </div>
        ))}
      </div>
    );

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.eyebrow}>ADMINISTRATION</p>
          <h1 style={styles.title}>Incident Settings</h1>
          <p style={styles.subtitle}>
            Review available incident categories and priority levels.
          </p>
        </div>

        <button style={styles.button} onClick={fetchSettings}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      <section style={styles.info}>
        <SettingsIcon size={20} />
        <div>
          <strong>Configuration overview</strong>
          <p>
            These settings determine the categories and priorities available
            when creating an incident.
          </p>
        </div>
      </section>

      {loading ? (
        <p style={styles.message}>Loading settings...</p>
      ) : error ? (
        <section style={styles.error}>
          <p>{error}</p>
          <button style={styles.button} onClick={fetchSettings}>
            Try again
          </button>
        </section>
      ) : (
        <section style={styles.grid}>
          <article style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.categoryIcon}>
                <Tag size={21} />
              </div>
              <span style={styles.count}>{categories.length}</span>
            </div>

            <h2 style={styles.cardTitle}>Incident Categories</h2>
            <p style={styles.cardDescription}>
              Categories used to classify reported incidents.
            </p>

            {renderItems(categories)}
          </article>

          <article style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.priorityIcon}>
                <Flag size={21} />
              </div>
              <span style={styles.count}>{priorities.length}</span>
            </div>

            <h2 style={styles.cardTitle}>Incident Priorities</h2>
            <p style={styles.cardDescription}>
              Priority levels used to determine incident urgency.
            </p>

            {renderItems(priorities)}
          </article>
        </section>
      )}
    </main>
  );
}

const styles = {
  page: { padding: 30, maxWidth: 1500, margin: "0 auto" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 26,
  },
  eyebrow: {
    color: "#2563eb",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.3,
    margin: "0 0 8px",
  },
  title: { margin: 0, fontSize: 28, color: "#0f172a" },
  subtitle: { color: "#64748b", fontSize: 13, marginTop: 8 },
  button: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 14px",
    border: "1px solid #dbe3ee",
    borderRadius: 8,
    background: "#fff",
    cursor: "pointer",
  },
  info: {
    display: "flex",
    alignItems: "flex-start",
    gap: 13,
    padding: 18,
    marginBottom: 24,
    border: "1px solid #bfdbfe",
    borderRadius: 10,
    background: "#eff6ff",
    color: "#1d4ed8",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 20,
  },
  card: {
    padding: 23,
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    background: "#fff",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryIcon: {
    display: "grid",
    placeItems: "center",
    width: 44,
    height: 44,
    borderRadius: 10,
    background: "#dbeafe",
    color: "#1d4ed8",
  },
  priorityIcon: {
    display: "grid",
    placeItems: "center",
    width: 44,
    height: 44,
    borderRadius: 10,
    background: "#fef3c7",
    color: "#92400e",
  },
  count: { fontSize: 22, fontWeight: 800, color: "#0f172a" },
  cardTitle: { margin: "20px 0 8px", fontSize: 17 },
  cardDescription: { color: "#64748b", fontSize: 12, lineHeight: 1.6 },
  list: { display: "flex", flexDirection: "column", gap: 10, marginTop: 20 },
  item: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    padding: "12px 13px",
    border: "1px solid #e2e8f0",
    borderRadius: 8,
  },
  itemName: {
    fontSize: 12,
    color: "#334155",
    fontWeight: 650,
    overflowWrap: "anywhere",
  },
  badge: {
    padding: "5px 8px",
    borderRadius: 20,
    fontSize: 10,
    whiteSpace: "nowrap",
  },
  empty: { marginTop: 20, color: "#64748b", fontSize: 12 },
  message: { padding: 35, textAlign: "center", color: "#64748b" },
  error: { padding: 24, color: "#b91c1c", fontSize: 13 },
};
