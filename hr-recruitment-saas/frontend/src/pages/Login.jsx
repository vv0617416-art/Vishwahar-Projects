import { useState } from "react";
import {
  useNavigate,
  Link,
} from "react-router-dom";

import api from "../api/axios";


function Login() {
  const navigate = useNavigate();


  // =====================================================
  // STATE
  // =====================================================

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  // =====================================================
  // HANDLE INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };


  // =====================================================
  // HANDLE LOGIN
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Login
      const loginResponse = await api.post(
        "/auth/login",
        formData
      );

      const token =
        loginResponse.data.access_token;

      // Save access token
      localStorage.setItem(
        "access_token",
        token
      );


      // Get current logged-in user
      const userResponse = await api.get(
        "/auth/me"
      );

      const user = userResponse.data;


      // Save user details
      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );


      // Role based navigation
      if (user.role === "company_admin") {
        navigate("/admin/dashboard");

      } else if (user.role === "recruiter") {
        navigate("/recruiter/dashboard");

      } else if (user.role === "hr_manager") {
        navigate("/hr/dashboard");

      } else if (user.role === "candidate") {
        navigate("/candidate/dashboard");

      } else {
        navigate("/login");
      }

    } catch (err) {
      console.error(err);

      const detail =
        err.response?.data?.detail;

      if (typeof detail === "string") {
        setError(detail);
      } else {
        setError(
          "Login failed. Please check your credentials."
        );
      }

    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="login-page">

      <div className="login-card">

        {/* HEADER */}

        <h1>
          HR Recruitment SaaS
        </h1>

        <p className="login-subtitle">
          Sign in to continue
        </p>


        {/* ERROR MESSAGE */}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}


        {/* LOGIN FORM */}

        <form onSubmit={handleSubmit}>

          {/* EMAIL */}

          <div className="form-group">

            <label>
              Email
            </label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

          </div>


          {/* PASSWORD */}

          <div className="form-group">

            <label>
              Password
            </label>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />

          </div>


          {/* LOGIN BUTTON */}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading
              ? "Signing in..."
              : "Login"}
          </button>

        </form>


        {/* REGISTER LINK */}

        <div className="login-register-link">

          <p>
            Don't have an account?{" "}

            <Link to="/register">
              Register
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;