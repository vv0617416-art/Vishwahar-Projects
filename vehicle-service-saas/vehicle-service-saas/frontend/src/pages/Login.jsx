import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async (e) => {
    e.preventDefault();

    try {
      // Login API
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const token = response.data.access_token;

      // Save Token
      localStorage.setItem("token", token);

      // Get Logged-in User
      const me = await api.get("/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const user = me.data;

      // Save User Details
      localStorage.setItem("user_id", user.id);
      localStorage.setItem("service_center_id", user.service_center_id);
      localStorage.setItem("full_name", user.full_name);
      localStorage.setItem("email", user.email);
      localStorage.setItem("role", user.role);

      alert("Login Successful");

      // Role Based Navigation
      switch (user.role) {
        case "admin":
          navigate("/dashboard");
          break;

        case "service_advisor":
          navigate("/dashboard");
          break;

        case "mechanic":
          navigate("/work-orders");
          break;

        case "customer":
          navigate("/appointments");
          break;

        default:
          navigate("/dashboard");
      }
    } catch (error) {
      alert(error.response?.data?.detail || "Invalid Email or Password");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#f5f5f5",
      }}
    >
      <form
        onSubmit={login}
        style={{
          background: "white",
          padding: "30px",
          borderRadius: "10px",
          boxShadow: "0 0 10px rgba(0,0,0,0.2)",
          width: "350px",
        }}
      >
        <h2 style={{ textAlign: "center" }}>
          Garage Management Login
        </h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "15px",
          }}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "15px",
          }}
          required
        />

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "20px",
            background: "#2563eb",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          Login
        </button>

        <div
          style={{
            textAlign: "center",
            marginTop: "15px",
          }}
        >
          <span>Don't have an account? </span>

          <Link
            to="/register"
            style={{
              color: "#2563eb",
              textDecoration: "none",
              fontWeight: "bold",
            }}
          >
            Register Here
          </Link>
        </div>
      </form>
    </div>
  );
}

export default Login;