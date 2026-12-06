import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, Banner, Field, Input } from "../components/ui";
import { defaultRouteForRole } from "../utils/nav";
import api from "../services/api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  async function onSubmit(values) {
    setServerError("");
    setSubmitting(true);
    const result = await login(values.email, values.password);
    setSubmitting(false);

    if (!result.success) {
      setServerError(result.message);
      return;
    }

    const profile = await api.get("/auth/me");
    const dest = location.state?.from || defaultRouteForRole(profile.data.role);
    navigate(dest, { replace: true });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-6 py-12">
        <div className="w-full max-w-sm">
          <p className="text-lg font-semibold text-text mb-8">
            Warehouse Manager
          </p>

          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber-deep mb-2">
            Sign in
          </p>
          <h2 className="font-display text-2xl font-semibold text-text mb-1">
            Welcome back
          </h2>
          <p className="text-sm text-text-muted mb-6">
            Enter your work email and password to open your console.
          </p>

          {serverError && (
            <div className="mb-4">
              <Banner tone="danger">{serverError}</Banner>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Field label="Email" error={errors.email?.message} required>
              <Input
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                error={errors.email}
                {...register("email", { required: "Email is required" })}
              />
            </Field>

            <Field label="Password" error={errors.password?.message} required>
              <Input
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                error={errors.password}
                {...register("password", { required: "Password is required" })}
              />
            </Field>

            <Button
              type="submit"
              variant="accent"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <p className="text-sm text-text-muted mt-6 text-center">
            New organization?{" "}
            <Link to="/register" className="text-ink font-medium hover:text-amber-deep">
              Register your company
            </Link>
          </p>
        </div>
    </div>
  );
}
