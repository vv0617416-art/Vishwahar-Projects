import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-ink">
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 text-paper">
        <div className="font-display text-4xl tracking-wide">
          FLEX<span className="text-chalk">CORE</span>
        </div>
        <div>
          <p className="font-display text-6xl leading-[0.95] mb-4">
            Run every
            <br />
            studio session
            <br />
            on one board.
          </p>
          <p className="text-white/50 max-w-md">
            Classes, bookings, attendance, memberships and payments —
            tracked live across every studio location.
          </p>
        </div>
        <div className="text-white/30 text-xs font-mono uppercase tracking-widest">
          Studio Ops Console
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center bg-paper p-6">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl text-ink mb-1">Sign in</h1>
          <p className="text-sm text-ink2 mb-6">
            Enter your credentials to access the console.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                required
                className="input"
                placeholder="you@studio.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                required
                className="input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="text-sm text-ink2 mt-6">
            New studio or member?{" "}
            <Link to="/register" className="text-ink font-semibold underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
