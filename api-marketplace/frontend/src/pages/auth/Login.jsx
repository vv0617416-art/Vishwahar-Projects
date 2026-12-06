import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: formData.email,
        password: formData.password,
      });

      const token = response.data.access_token;

      // Store JWT token
      localStorage.setItem("access_token", token);

      // Decode JWT payload
      const payload = JSON.parse(
        atob(token.split(".")[1])
      );

      // Store user role
      localStorage.setItem(
        "user_role",
        payload.role
      );

      // Role-based navigation
      if (payload.role === "platform_admin") {
        navigate("/admin");
      } else if (payload.role === "api_provider") {
        navigate("/provider");
      } else if (payload.role === "developer") {
        navigate("/developer");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);

      const detail = error.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item.msg)
            .join(", ")
        );
      } else {
        setError(
          detail || "Invalid email or password"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">

      <div className="grid min-h-screen lg:grid-cols-2">

        {/* ================= LEFT SECTION ================= */}

        <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-950 px-12 py-12 text-white">

          {/* Background decoration */}

          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-400/20 blur-3xl"></div>

          <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl"></div>

          <div className="relative z-10 flex w-full flex-col justify-between">

            {/* Logo */}

            <div>
              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-xl font-bold backdrop-blur">
                  API
                </div>

                <div>
                  <h1 className="text-xl font-bold">
                    API Marketplace
                  </h1>

                  <p className="text-xs text-blue-100">
                    Developer Platform
                  </p>
                </div>

              </div>
            </div>

            {/* Main Content */}

            <div className="max-w-xl">

              <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-200">
                Welcome Back
              </p>

              <h2 className="text-5xl font-bold leading-tight">
                Build.
                <br />
                Connect.
                <br />
                Scale.
              </h2>

              <p className="mt-6 max-w-lg text-base leading-7 text-blue-100">
                Discover APIs, manage subscriptions,
                generate API keys and monitor your
                API usage from one powerful platform.
              </p>

              {/* Features */}

              <div className="mt-10 space-y-4">

                <div className="flex items-center gap-4">

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                    ✓
                  </div>

                  <div>
                    <p className="font-semibold">
                      Discover powerful APIs
                    </p>

                    <p className="text-sm text-blue-200">
                      Find APIs for your applications
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-4">

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                    ✓
                  </div>

                  <div>
                    <p className="font-semibold">
                      Secure API access
                    </p>

                    <p className="text-sm text-blue-200">
                      Manage keys and subscriptions securely
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-4">

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                    ✓
                  </div>

                  <div>
                    <p className="font-semibold">
                      Monitor API usage
                    </p>

                    <p className="text-sm text-blue-200">
                      Track requests and usage analytics
                    </p>
                  </div>

                </div>

              </div>

            </div>

            {/* Footer */}

            <p className="text-sm text-blue-200">
              © 2026 API Marketplace
            </p>

          </div>
        </div>

        {/* ================= RIGHT SECTION ================= */}

        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">

          <div className="w-full max-w-md">

            {/* Mobile Logo */}

            <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow-lg">
                API
              </div>

              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  API Marketplace
                </h1>

                <p className="text-xs text-slate-500">
                  Developer Platform
                </p>
              </div>

            </div>

            {/* Login Card */}

            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60 sm:p-10">

              {/* Header */}

              <div className="mb-8">

                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
                  →
                </div>

                <h2 className="text-3xl font-bold text-slate-900">
                  Welcome back
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Sign in to access your API Marketplace
                  account.
                </p>

              </div>

              {/* Error */}

              {error && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3">

                  <div className="flex items-start gap-3">

                    <span className="mt-0.5 text-red-500">
                      !
                    </span>

                    <p className="text-sm font-medium leading-5 text-red-700">
                      {error}
                    </p>

                  </div>

                </div>
              )}

              {/* Form */}

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                {/* Email */}

                <div>

                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email address
                  </label>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />

                </div>

                {/* Password */}

                <div>

                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />

                </div>

                {/* Login Button */}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 hover:shadow-blue-300 focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-3">

                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>

                      Logging in...

                    </span>
                  ) : (
                    "Login"
                  )}
                </button>

              </form>

              {/* Register */}

              <div className="mt-8 border-t border-slate-100 pt-6 text-center">

                <p className="text-sm text-slate-500">
                  Don't have an account?
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="mt-2 font-semibold text-blue-600 transition hover:text-blue-700 hover:underline"
                >
                  Create an account
                </button>

              </div>

            </div>

            {/* Security Text */}

            <p className="mt-6 text-center text-xs text-slate-400">
              Secure authentication powered by JWT
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;