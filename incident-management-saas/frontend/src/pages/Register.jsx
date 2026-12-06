import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "reporter",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });

      toast.success("Registration successful. Please log in.");
      navigate("/login", { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;

      const errorMessage =
        typeof detail === "string"
          ? detail
          : "Registration failed. Please check your details.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <div style={styles.logo}>IM</div>

        <h1 style={styles.heading}>Create your account</h1>

        <p style={styles.subtitle}>
          Register to access Incident Management.
        </p>

        {error && (
          <div role="alert" style={styles.error}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <label htmlFor="name" style={styles.label}>
            Full name
          </label>

          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            autoComplete="name"
            required
            style={styles.input}
          />

          <label htmlFor="email" style={styles.label}>
            Email address
          </label>

          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@company.com"
            autoComplete="email"
            required
            style={styles.input}
          />

          <label htmlFor="password" style={styles.label}>
            Password
          </label>

          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create a password"
            autoComplete="new-password"
            minLength={6}
            required
            style={styles.input}
          />

          <label htmlFor="role" style={styles.label}>
            Role
          </label>

          <select
            id="role"
            name="role"
            value={form.role}
            onChange={handleChange}
            required
            style={styles.input}
          >
            <option value="reporter">Reporter</option>
            <option value="support_agent">Support Agent</option>
            <option value="manager">Manager</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submit,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account?{" "}
          <Link to="/login" style={styles.link}>
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    background: "#f1f5f9",
    fontFamily: "Inter, Arial, sans-serif",
    boxSizing: "border-box",
  },

  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "36px",
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    boxShadow: "0 12px 36px rgba(15, 23, 42, 0.08)",
    boxSizing: "border-box",
  },

  logo: {
    width: "48px",
    height: "48px",
    display: "grid",
    placeItems: "center",
    background: "#2563eb",
    color: "#fff",
    borderRadius: "12px",
    fontWeight: 800,
    marginBottom: "24px",
  },

  heading: {
    margin: "0 0 8px",
    color: "#0f172a",
    fontSize: "26px",
  },

  subtitle: {
    margin: "0 0 24px",
    color: "#64748b",
    fontSize: "14px",
  },

  error: {
    marginBottom: "18px",
    padding: "12px",
    borderRadius: "8px",
    background: "#fef2f2",
    color: "#b91c1c",
    fontSize: "13px",
    overflowWrap: "anywhere",
  },

  form: {
    display: "flex",
    flexDirection: "column",
  },

  label: {
    marginBottom: "8px",
    color: "#334155",
    fontSize: "14px",
    fontWeight: 600,
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    marginBottom: "18px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    background: "#fff",
  },

  submit: {
    padding: "13px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "#fff",
    fontSize: "15px",
    fontWeight: 700,
  },

  footer: {
    margin: "24px 0 0",
    textAlign: "center",
    color: "#64748b",
    fontSize: "14px",
  },

  link: {
    color: "#2563eb",
    fontWeight: 700,
    textDecoration: "none",
  },
};