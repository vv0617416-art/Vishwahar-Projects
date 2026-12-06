
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Factory, Mail, Lock, ArrowRight } from "lucide-react";
import useAuth from "../../hooks/useAuth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({ email, password });
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">

        {/* Left side */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 p-12 text-white md:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-blue-400/20" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-3">
              <Factory size={28} />
            </div>
            <span className="text-xl font-bold">
              Manufacturing SaaS
            </span>
          </div>

          <div className="relative z-10">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-blue-200">
              Production · Quality · Inventory
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              Smarter manufacturing.
              <br />
              Better control.
            </h1>

            <p className="mt-5 max-w-sm leading-7 text-blue-100">
              Manage production operations, materials,
              quality inspections, and reports in one place.
            </p>
          </div>

          <p className="relative z-10 text-sm text-blue-200">
            Manufacturing Production & Quality Control
          </p>
        </div>

        {/* Right side */}
        <div className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">

            <div className="mb-8 md:hidden">
              <div className="mb-4 inline-flex rounded-xl bg-blue-600 p-3 text-white">
                <Factory size={28} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">
                Manufacturing SaaS
              </h1>
            </div>

            <div className="mb-8">
              <p className="text-sm font-semibold text-blue-600">
                WELCOME BACK
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Sign in to your account
              </h2>
              <p className="mt-3 text-slate-500">
                Enter your details to access your dashboard.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {String(error)}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100">
                  <Mail size={19} className="text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    autoComplete="email"
                    className="w-full bg-transparent py-3.5 text-slate-900 outline-none placeholder:text-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100">
                  <Lock size={19} className="text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full bg-transparent py-3.5 text-slate-900 outline-none placeholder:text-slate-400"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            <div className="mt-7 text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Create account
              </Link>
            </div>

            <p className="mt-10 text-center text-xs text-slate-400">
              © 2026 Manufacturing SaaS. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
