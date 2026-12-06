
import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  Plus,
  RefreshCw,
  Clock3,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  priority: "High",
  first_response_minutes: "30",
  resolution_minutes: "240",
  exclude_pending_time: false,
  is_active: true,
};

function formatMinutes(value) {
  const minutes = Number(value);

  if (!Number.isFinite(minutes) || minutes <= 0) return "—";
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} hr${hours > 1 ? "s" : ""}`;
  }

  return `${hours} hr ${remainingMinutes} min`;
}

function getPriorityColor(priority) {
  const value = String(priority || "").toLowerCase();

  if (value === "critical") {
    return { background: "#fef2f2", color: "#b91c1c" };
  }

  if (value === "urgent") {
    return { background: "#ffedd5", color: "#9a3412" };
  }

  if (value === "high") {
    return { background: "#fff7ed", color: "#c2410c" };
  }

  if (value === "medium") {
    return { background: "#fefce8", color: "#854d0e" };
  }

  if (value === "low") {
    return { background: "#ecfdf5", color: "#047857" };
  }

  return { background: "#eff6ff", color: "#1d4ed8" };
}

function getErrorMessage(error, fallback) {
  const detail = error?.response?.data?.detail;
  return typeof detail === "string" ? detail : fallback;
}

export default function SlaPolicies() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchPolicies = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/sla/policies");
      setPolicies(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load SLA policies.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const openCreateForm = () => {
    setEditingPolicy(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (policy) => {
    setEditingPolicy(policy);
    setForm({
      priority: policy.priority,
      first_response_minutes: String(policy.first_response_minutes),
      resolution_minutes: String(policy.resolution_minutes),
      exclude_pending_time: Boolean(policy.exclude_pending_time),
      is_active: Boolean(policy.is_active),
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingPolicy(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isAdmin) {
      toast.error("Only administrators can manage SLA policies.");
      return;
    }

    const firstResponse = Number(form.first_response_minutes);
    const resolution = Number(form.resolution_minutes);

    if (
      !Number.isInteger(firstResponse) ||
      firstResponse <= 0 ||
      !Number.isInteger(resolution) ||
      resolution <= 0
    ) {
      toast.error("Response and resolution times must be positive whole minutes.");
      return;
    }

    const payload = {
      first_response_minutes: firstResponse,
      resolution_minutes: resolution,
      exclude_pending_time: form.exclude_pending_time,
      is_active: form.is_active,
    };

    if (!editingPolicy) {
      payload.priority = form.priority.trim();
    }

    setSaving(true);

    try {
      if (editingPolicy) {
        await api.patch(
          `/sla/policies/${editingPolicy.id}`,
          payload
        );
        toast.success("SLA policy updated successfully.");
      } else {
        await api.post("/sla/policies", {
          ...payload,
          priority: form.priority.trim(),
        });
        toast.success("SLA policy created successfully.");
      }

      closeForm();
      await fetchPolicies();
    } catch (err) {
      toast.error(
        getErrorMessage(
          err,
          editingPolicy
            ? "Unable to update SLA policy."
            : "Unable to create SLA policy."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (policy) => {
    if (!isAdmin) {
      toast.error("Only administrators can delete SLA policies.");
      return;
    }

    const confirmed = window.confirm(
      `Delete the ${policy.priority} SLA policy?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/sla/policies/${policy.id}`);
      toast.success("SLA policy deleted successfully.");
      await fetchPolicies();
    } catch (err) {
      toast.error(
        getErrorMessage(
          err,
          "Unable to delete this policy. It may be in use by an incident."
        )
      );
    }
  };

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.eyebrow}>SERVICE LEVEL MANAGEMENT</p>
          <h1 style={styles.title}>SLA Policies</h1>
          <p style={styles.subtitle}>
            Configure response and resolution targets for incident priorities.
          </p>
        </div>

        <div style={styles.actions}>
          <button
            type="button"
            style={styles.secondaryButton}
            onClick={fetchPolicies}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {isAdmin && (
            <button
              type="button"
              style={styles.primaryButton}
              onClick={openCreateForm}
            >
              <Plus size={17} />
              Create SLA Policy
            </button>
          )}
        </div>
      </header>

      {error && (
        <div style={styles.errorBanner}>
          <span>{error}</span>
          <button type="button" onClick={fetchPolicies} style={styles.retryButton}>
            Retry
          </button>
        </div>
      )}

      {showForm && isAdmin && (
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formHeader}>
            <div>
              <h2 style={styles.formTitle}>
                {editingPolicy ? "Edit SLA Policy" : "Create SLA Policy"}
              </h2>
              <p style={styles.formSubtitle}>
                All time values are in minutes.
              </p>
            </div>

            <button
              type="button"
              style={styles.closeButton}
              onClick={closeForm}
              aria-label="Close form"
            >
              <X size={19} />
            </button>
          </div>

          <div style={styles.formGrid}>
            <label style={styles.label}>
              Priority *
              <select
                style={styles.input}
                value={form.priority}
                disabled={Boolean(editingPolicy)}
                onChange={(event) =>
                  setForm({ ...form, priority: event.target.value })
                }
                required
              >
                <option value="Critical">Critical</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              {editingPolicy && (
                <small style={styles.help}>
                  Priority cannot be changed using the current update schema.
                </small>
              )}
            </label>

            <label style={styles.label}>
              First Response Target (minutes) *
              <input
                style={styles.input}
                type="number"
                min="1"
                step="1"
                required
                value={form.first_response_minutes}
                onChange={(event) =>
                  setForm({
                    ...form,
                    first_response_minutes: event.target.value,
                  })
                }
              />
            </label>

            <label style={styles.label}>
              Resolution Target (minutes) *
              <input
                style={styles.input}
                type="number"
                min="1"
                step="1"
                required
                value={form.resolution_minutes}
                onChange={(event) =>
                  setForm({
                    ...form,
                    resolution_minutes: event.target.value,
                  })
                }
              />
            </label>
          </div>

          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={form.exclude_pending_time}
              onChange={(event) =>
                setForm({
                  ...form,
                  exclude_pending_time: event.target.checked,
                })
              }
            />
            Exclude pending time from SLA calculation
          </label>

          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(event) =>
                setForm({ ...form, is_active: event.target.checked })
              }
            />
            Policy is active
          </label>

          <div style={styles.formActions}>
            <button
              type="button"
              style={styles.secondaryButton}
              onClick={closeForm}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              style={styles.primaryButton}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingPolicy
                  ? "Save Changes"
                  : "Create Policy"}
            </button>
          </div>
        </form>
      )}

      <section style={styles.summaryCard}>
        <div style={styles.summaryIcon}>
          <ShieldCheck size={23} />
        </div>
        <div>
          <p style={styles.muted}>Configured Policies</p>
          <h2 style={styles.summaryCount}>{policies.length}</h2>
        </div>
      </section>

      {loading ? (
        <p style={styles.message}>Loading SLA policies...</p>
      ) : policies.length === 0 ? (
        <section style={styles.emptyCard}>
          <ShieldCheck size={32} color="#94a3b8" />
          <h2>No SLA policies configured</h2>
          <p>Create a policy to define response and resolution targets.</p>
          {isAdmin && (
            <button
              type="button"
              style={styles.primaryButton}
              onClick={openCreateForm}
            >
              <Plus size={17} />
              Create First Policy
            </button>
          )}
        </section>
      ) : (
        <section style={styles.grid}>
          {policies.map((policy) => (
            <article key={policy.id} style={styles.card}>
              <div style={styles.cardTop}>
                <div style={styles.policyIcon}>
                  <ShieldCheck size={21} />
                </div>

                <span
                  style={{
                    ...styles.priorityBadge,
                    ...getPriorityColor(policy.priority),
                  }}
                >
                  {policy.priority}
                </span>
              </div>

              <h2 style={styles.cardTitle}>{policy.priority} SLA</h2>

              <div style={styles.targetRow}>
                <Clock3 size={17} color="#64748b" />
                <span>Response target</span>
                <strong>{formatMinutes(policy.first_response_minutes)}</strong>
              </div>

              <div style={styles.targetRow}>
                <Clock3 size={17} color="#64748b" />
                <span>Resolution target</span>
                <strong>{formatMinutes(policy.resolution_minutes)}</strong>
              </div>

              <div style={styles.targetRow}>
                <span>Exclude pending time</span>
                <strong>{policy.exclude_pending_time ? "Yes" : "No"}</strong>
              </div>

              <div style={styles.cardFooter}>
                <span style={styles.policyId}>Policy ID: #{policy.id}</span>
                <span
                  style={{
                    ...styles.activeBadge,
                    background: policy.is_active ? "#dcfce7" : "#f1f5f9",
                    color: policy.is_active ? "#166534" : "#64748b",
                  }}
                >
                  {policy.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              {isAdmin && (
                <div style={styles.cardActions}>
                  <button
                    type="button"
                    style={styles.editButton}
                    onClick={() => openEditForm(policy)}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    style={styles.deleteButton}
                    onClick={() => handleDelete(policy)}
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

const styles = {
  page: {
    padding: 30,
    maxWidth: 1500,
    margin: "0 auto",
    color: "#0f172a",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 26,
  },
  eyebrow: {
    margin: "0 0 8px",
    color: "#2563eb",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.3,
  },
  title: { margin: 0, fontSize: 28, fontWeight: 800 },
  subtitle: { marginTop: 8, color: "#64748b", fontSize: 13 },
  actions: { display: "flex", gap: 10, flexWrap: "wrap" },
  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "11px 15px",
    border: 0,
    borderRadius: 8,
    background: "#2563eb",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "10px 14px",
    border: "1px solid #dbe3ee",
    borderRadius: 8,
    background: "#fff",
    color: "#334155",
    cursor: "pointer",
  },
  errorBanner: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    padding: 15,
    marginBottom: 20,
    border: "1px solid #fecaca",
    borderRadius: 8,
    background: "#fef2f2",
    color: "#b91c1c",
    fontSize: 13,
  },
  retryButton: {
    border: 0,
    background: "transparent",
    color: "#1d4ed8",
    cursor: "pointer",
    fontWeight: 700,
  },
  form: {
    padding: 24,
    marginBottom: 24,
    border: "1px solid #dbe3ee",
    borderRadius: 12,
    background: "#fff",
  },
  formHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 22,
  },
  formTitle: { margin: 0, fontSize: 18 },
  formSubtitle: { margin: "7px 0 0", color: "#64748b", fontSize: 12 },
  closeButton: {
    display: "grid",
    placeItems: "center",
    width: 34,
    height: 34,
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    background: "#fff",
    cursor: "pointer",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 16,
    marginBottom: 20,
  },
  label: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    color: "#475569",
    fontSize: 12,
    fontWeight: 650,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    background: "#fff",
    color: "#0f172a",
  },
  help: { color: "#64748b", fontWeight: 400, lineHeight: 1.5 },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    margin: "13px 0",
    color: "#475569",
    fontSize: 13,
  },
  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    flexWrap: "wrap",
    marginTop: 22,
  },
  summaryCard: {
    display: "flex",
    alignItems: "center",
    gap: 15,
    width: "min(100%, 300px)",
    boxSizing: "border-box",
    padding: 22,
    marginBottom: 24,
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    background: "#fff",
  },
  summaryIcon: {
    display: "grid",
    placeItems: "center",
    width: 46,
    height: 46,
    borderRadius: 10,
    background: "#dcfce7",
    color: "#15803d",
  },
  muted: { margin: "5px 0 0", color: "#64748b", fontSize: 12 },
  summaryCount: { margin: "7px 0 0", fontSize: 24 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 20,
  },
  card: {
    padding: 24,
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    background: "#fff",
    minWidth: 0,
  },
  cardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  policyIcon: {
    display: "grid",
    placeItems: "center",
    width: 44,
    height: 44,
    borderRadius: 10,
    background: "#dbeafe",
    color: "#2563eb",
  },
  priorityBadge: {
    padding: "6px 10px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 600,
  },
  cardTitle: { margin: "20px 0", fontSize: 18 },
  targetRow: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    padding: "13px 0",
    borderBottom: "1px solid #f1f5f9",
    color: "#64748b",
    fontSize: 12,
  },
  cardFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 18,
  },
  policyId: { color: "#64748b", fontSize: 11 },
  activeBadge: { padding: "5px 9px", borderRadius: 20, fontSize: 10 },
  cardActions: {
    display: "flex",
    gap: 10,
    marginTop: 18,
    paddingTop: 15,
    borderTop: "1px solid #f1f5f9",
  },
  editButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 12px",
    border: "1px solid #bfdbfe",
    borderRadius: 7,
    background: "#eff6ff",
    color: "#1d4ed8",
    cursor: "pointer",
  },
  deleteButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 12px",
    border: "1px solid #fecaca",
    borderRadius: 7,
    background: "#fef2f2",
    color: "#b91c1c",
    cursor: "pointer",
  },
  message: { padding: 35, textAlign: "center", color: "#64748b" },
  emptyCard: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    padding: 40,
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    background: "#fff",
    textAlign: "center",
  },
};
