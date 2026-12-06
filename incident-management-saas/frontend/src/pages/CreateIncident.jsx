import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/client";

export default function CreateIncident() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    priority: "",
    affected_service: "",
  });

  const [categories, setCategories] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOptions() {
      setLoadingOptions(true);
      setError("");

      try {
        const [categoryResponse, priorityResponse] = await Promise.all([
          api.get("/incident-settings/categories"),
          api.get("/incident-settings/priorities"),
        ]);

        if (!active) return;

        const categoryList =
          categoryResponse.data?.categories || [];

        const priorityList =
          priorityResponse.data?.priorities || [];

        setCategories(categoryList);
        setPriorities(priorityList);

        setForm((current) => ({
          ...current,
          category: current.category || categoryList[0] || "",
          priority: current.priority || priorityList[0] || "",
        }));
      } catch (err) {
        console.error(
          "Incident settings error:",
          err.response?.status,
          err.response?.data || err.message
        );

        if (!active) return;

        const detail = err.response?.data?.detail;

        const message =
          typeof detail === "string"
            ? detail
            : "Unable to load categories and priorities.";

        setError(message);
        toast.error(message);
      } finally {
        if (active) {
          setLoadingOptions(false);
        }
      }
    }

    loadOptions();

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.title.trim() || !form.description.trim()) {
      const message = "Please enter the incident title and description.";
      setError(message);
      toast.error(message);
      return;
    }

    if (!form.category || !form.priority) {
      const message = "Please select a category and priority.";
      setError(message);
      toast.error(message);
      return;
    }

    if (!form.affected_service.trim()) {
      const message = "Please enter the affected service.";
      setError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/incidents", {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
        affected_service: form.affected_service.trim(),
      });

      toast.success("Incident created successfully!");

      const incidentId =
        response.data?.id ?? response.data?.incident_id;

      if (incidentId != null) {
        navigate(`/incidents/${incidentId}`);
      } else {
        navigate("/incidents");
      }
    } catch (err) {
      console.error(
        "Create incident error:",
        err.response?.status,
        err.response?.data || err.message
      );

      const detail = err.response?.data?.detail;

      const message =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg).join(", ")
            : "Unable to create incident. Please check the form and try again.";

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <Link to="/incidents" style={styles.backLink}>
          <ArrowLeft size={17} />
          Back to incidents
        </Link>

        <header style={styles.header}>
          <p style={styles.eyebrow}>INCIDENT MANAGEMENT</p>
          <h1 style={styles.title}>Create Incident</h1>
          <p style={styles.subtitle}>
            Report an issue so your team can investigate and resolve it.
          </p>
        </header>

        {error && (
          <div role="alert" style={styles.error}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.card}>
          <div style={styles.field}>
            <label htmlFor="title" style={styles.label}>
              Incident title *
            </label>

            <input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Example: Login service unavailable"
              minLength={3}
              maxLength={200}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="description" style={styles.label}>
              Description *
            </label>

            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the issue, its impact, and any error messages."
              minLength={5}
              rows={5}
              required
              style={styles.textarea}
            />
          </div>

          <div style={styles.twoColumns}>
            <div style={styles.field}>
              <label htmlFor="category" style={styles.label}>
                Category *
              </label>

              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                disabled={loadingOptions || categories.length === 0}
                required
                style={styles.input}
              >
                <option value="">
                  {loadingOptions ? "Loading..." : "Select category"}
                </option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.field}>
              <label htmlFor="priority" style={styles.label}>
                Priority *
              </label>

              <select
                id="priority"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                disabled={loadingOptions || priorities.length === 0}
                required
                style={styles.input}
              >
                <option value="">
                  {loadingOptions ? "Loading..." : "Select priority"}
                </option>

                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={styles.field}>
            <label htmlFor="affected_service" style={styles.label}>
              Affected service *
            </label>

            <input
              id="affected_service"
              name="affected_service"
              value={form.affected_service}
              onChange={handleChange}
              placeholder="Example: Authentication Service"
              minLength={2}
              maxLength={150}
              required
              style={styles.input}
            />
          </div>

          {!loadingOptions &&
            (categories.length === 0 || priorities.length === 0) && (
              <p style={styles.helper}>
                No active categories or priorities are available. Ask an
                administrator to configure them before creating an incident.
              </p>
            )}

          <div style={styles.footer}>
            <Link to="/incidents" style={styles.cancelButton}>
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                submitting ||
                loadingOptions ||
                categories.length === 0 ||
                priorities.length === 0
              }
              style={{
                ...styles.submitButton,
                opacity: submitting || loadingOptions ? 0.65 : 1,
              }}
            >
              <Send size={16} />
              {submitting ? "Creating..." : "Create Incident"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "32px 20px",
    background: "#f8fafc",
    color: "#0f172a",
    fontFamily: "Inter, Arial, sans-serif",
    boxSizing: "border-box",
  },

  container: {
    maxWidth: "820px",
    margin: "0 auto",
  },

  backLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    color: "#475569",
    textDecoration: "none",
    fontSize: "13px",
    marginBottom: "24px",
  },

  header: {
    marginBottom: "24px",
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
    lineHeight: 1.6,
  },

  card: {
    padding: "28px",
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "22px",
    minWidth: 0,
  },

  label: {
    color: "#334155",
    fontSize: "13px",
    fontWeight: 700,
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#fff",
    color: "#0f172a",
    fontSize: "14px",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontFamily: "inherit",
    fontSize: "14px",
    resize: "vertical",
    lineHeight: 1.6,
  },

  twoColumns: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
  },

  error: {
    marginBottom: "18px",
    padding: "13px",
    borderRadius: "8px",
    background: "#fef2f2",
    color: "#b91c1c",
    fontSize: "13px",
    overflowWrap: "anywhere",
  },

  helper: {
    margin: "0 0 20px",
    color: "#92400e",
    background: "#fffbeb",
    borderRadius: "8px",
    padding: "12px",
    fontSize: "13px",
    lineHeight: 1.6,
  },

  footer: {
    display: "flex",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: "12px",
    paddingTop: "18px",
    borderTop: "1px solid #e2e8f0",
  },

  cancelButton: {
    display: "inline-flex",
    alignItems: "center",
    padding: "11px 16px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    color: "#334155",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: 700,
  },

  submitButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "11px 16px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
  },
};