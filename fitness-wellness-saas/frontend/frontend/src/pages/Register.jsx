import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";

const ROLES = [
  { value: "member", label: "Member" },
  { value: "trainer", label: "Trainer" },
  { value: "studio_admin", label: "Studio Admin" },
  { value: "super_admin", label: "Super Admin" },
];

export default function Register() {
  const { register } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    studio_name: "",
    full_name: "",
    email: "",
    password: "",
    role: "member",
  });
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await register(form);
      setCreated(res.data);
      show("Account created. Please sign in.");
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink p-6">
        <div className="w-full max-w-md bg-paper rounded p-8 text-center">
          <p className="badge bg-sage-soft text-sage border-sage mb-4">Account Created</p>
          <h1 className="font-display text-3xl text-ink mb-2">Welcome, {form.full_name.split(" ")[0]}</h1>
          {(created.role === "trainer" || created.role === "member") && (
            <div className="card p-4 my-4 text-left">
              <p className="text-sm text-ink2">
                Your studio admin needs this ID to link your{" "}
                {created.role === "trainer" ? "trainer" : "member"} profile:
              </p>
              <p className="scoreboard-num text-4xl text-ink mt-2">
                User ID: {created.user_id}
              </p>
            </div>
          )}
          <button className="btn btn-primary w-full mt-2" onClick={() => navigate("/login")}>
            Continue to sign in
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink p-6">
      <div className="w-full max-w-md bg-paper rounded p-8">
        <h1 className="font-display text-3xl text-ink mb-1">Create account</h1>
        <p className="text-sm text-ink2 mb-6">
          Join an existing studio by name, or start a new one.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input
              required
              className="input"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Role</label>
            <select
              className="input"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Studio Name</label>
            <input
              required
              className="input"
              placeholder="e.g. Pulse Fitness"
              value={form.studio_name}
              onChange={(e) => setForm({ ...form, studio_name: e.target.value })}
            />
            <p className="text-xs text-ink2 mt-1">
              Matches an existing studio by exact name, or creates a new one.
              Ignored for Super Admin.
            </p>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>

        <p className="text-sm text-ink2 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-ink font-semibold underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
