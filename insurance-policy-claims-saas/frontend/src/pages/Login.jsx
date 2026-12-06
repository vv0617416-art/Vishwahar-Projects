import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const data = response.data;

      localStorage.setItem(
        "token",
        data.access_token
      );

      localStorage.setItem(
        "role",
        data.role
      );

      localStorage.setItem(
        "user_id",
        data.user_id
      );

      localStorage.setItem(
        "company_id",
        data.company_id ?? ""
      );

      // Role based navigation

      if (data.role === "super_admin") {
        navigate("/super-admin");
      }

      else if (data.role === "company_admin") {
        navigate("/company-admin");
      }

      else if (data.role === "agent") {
        navigate("/agent");
      }

      else if (data.role === "customer") {
        navigate("/customer");
      }

      else if (data.role === "surveyor") {
        navigate("/surveyor");
      }

      else {
        setError("Unknown user role");
      }

    } catch (error) {

      console.error(error);

      setError(
        error.response?.data?.detail ||
        "Login failed"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f4f7fb",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >

      <div
        style={{
          width: "100%",
          maxWidth: "900px",
          minHeight: "520px",
          display: "flex",
          background: "#ffffff",
          borderRadius: "18px",
          overflow: "hidden",
          boxShadow: "0 15px 40px rgba(0,0,0,0.10)",
        }}
      >

        {/* =========================
            LEFT SIDE
        ========================= */}

        <div
          style={{
            flex: 1,
            background: "#111827",
            color: "#ffffff",
            padding: "55px 45px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >

          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "12px",
              background: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              fontWeight: "bold",
              marginBottom: "25px",
            }}
          >
            IS
          </div>

          <h1
            style={{
              fontSize: "34px",
              margin: "0 0 12px",
              fontWeight: "700",
            }}
          >
            Insurance SaaS
          </h1>

          <p
            style={{
              fontSize: "16px",
              lineHeight: "1.7",
              color: "#cbd5e1",
              margin: 0,
              maxWidth: "350px",
            }}
          >
            Insurance Policy & Claims Management
            Platform
          </p>

          <div
            style={{
              marginTop: "35px",
              fontSize: "14px",
              color: "#94a3b8",
            }}
          >
            Manage policies, claims and settlements
            easily from one platform.
          </div>

        </div>


        {/* =========================
            RIGHT SIDE
        ========================= */}

        <div
          style={{
            flex: 1,
            padding: "55px 50px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >

          <div
            style={{
              marginBottom: "30px",
            }}
          >

            <h2
              style={{
                fontSize: "30px",
                color: "#172033",
                margin: "0 0 8px",
              }}
            >
              Welcome back
            </h2>

            <p
              style={{
                color: "#64748b",
                margin: 0,
                fontSize: "15px",
              }}
            >
              Login to your account
            </p>

          </div>


          <form onSubmit={handleLogin}>

            {/* EMAIL */}

            <div
              style={{
                marginBottom: "20px",
              }}
            >

              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#334155",
                }}
              >
                Email
              </label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "13px 14px",
                  border: "1px solid #dbe2ea",
                  borderRadius: "9px",
                  fontSize: "14px",
                  outline: "none",
                }}
              />

            </div>


            {/* PASSWORD */}

            <div
              style={{
                marginBottom: "20px",
              }}
            >

              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#334155",
                }}
              >
                Password
              </label>

              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "13px 14px",
                  border: "1px solid #dbe2ea",
                  borderRadius: "9px",
                  fontSize: "14px",
                  outline: "none",
                }}
              />

            </div>


            {/* ERROR */}

            {error && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#dc2626",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  marginBottom: "18px",
                }}
              >
                {error}
              </div>
            )}


            {/* LOGIN BUTTON */}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                border: "none",
                borderRadius: "9px",
                padding: "13px",
                background: loading
                  ? "#93c5fd"
                  : "#2563eb",
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: "600",
                cursor: loading
                  ? "not-allowed"
                  : "pointer",
              }}
            >
              {loading
                ? "Logging in..."
                : "Login"}
            </button>

          </form>


          <p
            style={{
              textAlign: "center",
              marginTop: "30px",
              fontSize: "12px",
              color: "#94a3b8",
            }}
          >
            Secure Insurance Management System
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;