import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", formData);

      const token = response.data.access_token;

      // Save Token
      localStorage.setItem("token", token);

      // Get Logged-in User
      const user = await api.get("/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Save User Details
      localStorage.setItem("role", user.data.role);
      localStorage.setItem("user", JSON.stringify(user.data));

      const role = user.data.role;

      if (role === "super_admin") {
        navigate("/super-admin/dashboard");
      } else if (role === "organizer") {
        navigate("/organizer/dashboard");
      } else if (role === "customer") {
        navigate("/customer/dashboard");
      } else if (role === "staff") {
        navigate("/staff/dashboard");
      }
    } catch (error) {
      console.log(error);
      alert("Invalid Email or Password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Logo / Title */}
        <div className="login-header">
          <div className="login-icon">🎟️</div>

          <h1>Event Ticketing</h1>
          <p>Manage your events and tickets easily</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="login-form">

          <div className="input-group">
            <label>Email Address</label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <div className="input-group">
            <label>Password</label>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Register */}
        <div className="register-section">
          <span>Don't have an account?</span>

          <Link to="/register">
            Create an account
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Login;