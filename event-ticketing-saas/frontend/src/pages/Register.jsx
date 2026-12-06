import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    organization_id: "",
    full_name: "",
    email: "",
    password: "",
    role: "customer",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (
      !formData.full_name ||
      !formData.email ||
      !formData.password
    ) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/register", {
        organization_id:
          formData.organization_id === ""
            ? null
            : Number(formData.organization_id),

        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });

      alert("Registration Successful");
      navigate("/");
    } catch (error) {
      alert(
        error.response?.data?.detail ||
          "Registration Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      <div className="register-card">

        {/* Header */}
        <div className="register-header">

          <div className="register-icon">
            🎟️
          </div>

          <h1>Create Account</h1>

          <p>
            Join Event Ticketing SaaS
          </p>

        </div>

        {/* Form */}
        <form
          onSubmit={handleRegister}
          className="register-form"
        >

          {/* Organization */}
          <div className="register-input-group">

            <label>
              Organization ID
              <span className="optional">
                Optional
              </span>
            </label>

            <input
              type="number"
              name="organization_id"
              placeholder="Enter organization ID"
              value={formData.organization_id}
              onChange={handleChange}
            />

          </div>

          {/* Full Name */}
          <div className="register-input-group">

            <label>
              Full Name
            </label>

            <input
              type="text"
              name="full_name"
              placeholder="Enter your full name"
              value={formData.full_name}
              onChange={handleChange}
            />

          </div>

          {/* Email */}
          <div className="register-input-group">

            <label>
              Email Address
            </label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
            />

          </div>

          {/* Password */}
          <div className="register-input-group">

            <label>
              Password
            </label>

            <input
              type="password"
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
            />

          </div>

          {/* Role */}
          <div className="register-input-group">

            <label>
              Account Type
            </label>

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="customer">
                Customer
              </option>

              <option value="organizer">
                Organizer
              </option>

              <option value="staff">
                Staff
              </option>
            </select>

          </div>

          {/* Register Button */}
          <button
            type="submit"
            className="register-button"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </button>

        </form>

        {/* Login */}
        <div className="login-section">

          <span>
            Already have an account?
          </span>

          <Link to="/">
            Login
          </Link>

        </div>

      </div>

    </div>
  );
}

export default Register;