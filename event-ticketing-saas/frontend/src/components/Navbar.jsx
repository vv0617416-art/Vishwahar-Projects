import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div
      style={{
        height: "70px",
        background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
        color: "#ffffff",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 28px",
        boxSizing: "border-box",
        boxShadow: "0 3px 12px rgba(0,0,0,0.12)",
      }}
    >
      {/* Logo / Brand */}
      <div
        style={{
          fontSize: "24px",
          fontWeight: "700",
          letterSpacing: "0.3px",
        }}
      >
        Event Ticketing SaaS
      </div>

      {/* Right Side */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "18px",
        }}
      >
        {/* User Info */}
        <div
          style={{
            textAlign: "right",
            lineHeight: "1.3",
          }}
        >
          <div
            style={{
              fontSize: "15px",
              fontWeight: "600",
            }}
          >
            {user?.full_name || "User"}
          </div>

          <div
            style={{
              fontSize: "12px",
              opacity: "0.85",
              textTransform: "capitalize",
            }}
          >
            {user?.role || "user"}
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          style={{
            background: "#ffffff",
            color: "#1d4ed8",
            border: "none",
            borderRadius: "8px",
            padding: "10px 18px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Navbar;