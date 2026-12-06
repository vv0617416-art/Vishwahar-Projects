import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function AuthPage() {
  const [isLogin, setIsLogin]   = useState(true);
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg]           = useState("");
  const [loading, setLoading]   = useState(false);
  const { login }               = useAuth();
  const navigate                = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(""); setLoading(true);
    try {
      if (!isLogin) {
        // Register — role எப்பவும் "student" fixed
        await apiFetch("/auth/register", { method: "POST", body: { email, password, role: "student" } });
        setMsg("Account created! Please login.");
        setIsLogin(true);
        setLoading(false);
        return;
      }
      const data = await apiFetch("/auth/login", { method: "POST", body: { email, password } });
      const me   = await apiFetch("/auth/me", { token: data.access_token });
      login(data.access_token, me);
      navigate(me.role === "instructor" ? "/instructor/dashboard" : "/app/courses");
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-center text-indigo-700 mb-1">🎓 LearnSaaS</h1>
        <p className="text-center text-gray-500 text-sm mb-6">
          {isLogin ? "Sign in to your account" : "Create a student account"}
        </p>

        {msg && (
          <div className={`mb-4 px-4 py-2 rounded text-sm ${
            msg.includes("created") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          }`}>{msg}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="••••••••" />
          </div>

          {/* Register */}
          {!isLogin && (
            <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-3">
              <span className="text-lg">🎓</span>
              <div>
                <div className="text-sm font-semibold text-indigo-700">Student Account</div>
                <div className="text-xs text-indigo-500">You will be registered as a student</div>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 text-sm font-semibold transition">
            {loading ? "Please wait..." : isLogin ? "Login" : "Register as Student"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => { setIsLogin(!isLogin); setMsg(""); }}
            className="text-indigo-600 font-semibold hover:underline">
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
}
