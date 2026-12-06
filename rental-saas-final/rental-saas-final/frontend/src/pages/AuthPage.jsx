import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function AuthPage() {
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("error");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      if (!isLogin) {
        // Register - name உம் அனுப்புகிறோம்
        await apiFetch("/auth/register", {
          method: "POST",
          body: { email, password, name, role: "tenant" },
        });
        setMsg("Account created! Please log in.");
        setMsgType("success");
        setIsLogin(true);
        setName("");
        setLoading(false);
        return;
      }

      // Login
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      const me = await apiFetch("/auth/me", { token: data.access_token });
      login(data.access_token, me);
    } catch (err) {
      setMsg(err.message);
      setMsgType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2>Rental Platform</h2>
        <p className="site-name">{isLogin ? "Sign in to your account" : "Create a new account"}</p>

        {msg && <div className={`msg msg-${msgType}`}>{msg}</div>}

        <form onSubmit={handleSubmit}>
          {/* Register-ல மட்டும் name field காட்டும் */}
          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button className="btn btn-blue" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isLogin ? "Login" : "Register"}
          </button>
        </form>

        <div className="toggle-link">
          {isLogin ? (
            <>Don't have an account? <span onClick={() => { setIsLogin(false); setMsg(""); }}>Register</span></>
          ) : (
            <>Already have an account? <span onClick={() => { setIsLogin(true); setMsg(""); }}>Login</span></>
          )}
        </div>
      </div>
    </div>
  );
}
