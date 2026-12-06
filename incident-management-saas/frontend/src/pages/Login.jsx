import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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
      await login({
        email: form.email.trim(),
        password: form.password,
      });

      toast.success("Login successful! Welcome back.");

      navigate("/dashboard", { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        err.message ||
        "Login failed. Please try again.";

      const errorMessage =
        typeof message === "string"
          ? message
          : "Unable to sign in. Please check your details.";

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

        <h1 style={styles.heading}>Welcome back</h1>

        <p style={styles.subtitle}>
          Sign in to your Incident Management workspace.
        </p>

        {error && (
          <div role="alert" style={styles.error}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <label htmlFor="email" style={styles.label}>
            Email address
          </label>

          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@company.com"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
            style={styles.input}
          />

          <label htmlFor="password" style={styles.label}>
            Password
          </label>

          <div style={styles.passwordWrapper}>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
              style={{
                ...styles.input,
                marginBottom: 0,
                paddingRight: "85px",
              }}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={styles.showPassword}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submit,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p style={styles.footer}>
          Need an account?{" "}
          <Link to="/register" style={styles.link}>
            Register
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
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    boxShadow: "0 12px 36px rgba(15, 23, 42, 0.08)",
    boxSizing: "border-box",
  },

  logo: {
    width: "48px",
    height: "48px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#2563eb",
    color: "#ffffff",
    borderRadius: "12px",
    fontWeight: 800,
    fontSize: "18px",
    marginBottom: "24px",
  },

  heading: {
    margin: "0 0 8px",
    color: "#0f172a",
    fontSize: "28px",
    fontWeight: 750,
  },

  subtitle: {
    margin: "0 0 26px",
    color: "#64748b",
    fontSize: "14px",
    lineHeight: 1.6,
  },

  error: {
    marginBottom: "18px",
    padding: "12px",
    borderRadius: "8px",
    color: "#b91c1c",
    background: "#fef2f2",
    border: "1px solid #fecaca",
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
    marginBottom: "20px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    outlineColor: "#2563eb",
    background: "#ffffff",
  },

  passwordWrapper: {
    position: "relative",
    marginBottom: "24px",
  },

  showPassword: {
    position: "absolute",
    right: "10px",
    top: "10px",
    padding: "4px",
    border: "none",
    background: "transparent",
    color: "#2563eb",
    cursor: "pointer",
    fontWeight: 600,
  },

  submit: {
    width: "100%",
    padding: "13px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "#ffffff",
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