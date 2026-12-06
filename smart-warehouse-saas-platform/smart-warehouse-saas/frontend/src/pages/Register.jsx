import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, Banner, Field, Input } from "../components/ui";
import { defaultRouteForRole } from "../utils/nav";

export default function Register() {
  const { register: registerOrg } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  async function onSubmit(values) {
    setServerError("");
    setSubmitting(true);
    const result = await registerOrg({
      organization_name: values.organization_name,
      full_name: values.full_name,
      email: values.email,
      password: values.password,
    });
    setSubmitting(false);

    if (!result.success) {
      setServerError(result.message);
      return;
    }

    navigate(defaultRouteForRole("organization_admin"), { replace: true });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-6 py-12">
        <div className="w-full max-w-sm">
          <p className="text-lg font-semibold text-text mb-8">
            Warehouse Manager
          </p>

          <p className="text-xs uppercase tracking-wide text-text-muted mb-2">
            Register
          </p>
          <h2 className="text-2xl font-semibold text-text mb-1">
            Create your organization
          </h2>
          <p className="text-sm text-text-muted mb-6">
            This creates your company workspace and your admin account.
          </p>

          {serverError && (
            <div className="mb-4">
              <Banner tone="danger">{serverError}</Banner>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Field
              label="Organization name"
              error={errors.organization_name?.message}
              required
            >
              <Input
                placeholder="Acme Logistics Pvt Ltd"
                error={errors.organization_name}
                {...register("organization_name", {
                  required: "Organization name is required",
                  minLength: { value: 2, message: "Too short" },
                })}
              />
            </Field>

            <Field label="Your full name" error={errors.full_name?.message} required>
              <Input
                placeholder="Jordan Rivera"
                error={errors.full_name}
                {...register("full_name", {
                  required: "Full name is required",
                  minLength: { value: 2, message: "Too short" },
                })}
              />
            </Field>

            <Field label="Work email" error={errors.email?.message} required>
              <Input
                type="email"
                placeholder="you@company.com"
                error={errors.email}
                {...register("email", { required: "Email is required" })}
              />
            </Field>

            <Field label="Password" error={errors.password?.message} required>
              <Input
                type="password"
                placeholder="At least 6 characters"
                error={errors.password}
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Use at least 6 characters" },
                })}
              />
            </Field>

            <Field
              label="Confirm password"
              error={errors.confirm_password?.message}
              required
            >
              <Input
                type="password"
                placeholder="Re-enter password"
                error={errors.confirm_password}
                {...register("confirm_password", {
                  required: "Please confirm your password",
                  validate: (v) => v === password || "Passwords don't match",
                })}
              />
            </Field>

            <Button
              type="submit"
              variant="accent"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? "Creating your workspace…" : "Create organization"}
            </Button>
          </form>

          <p className="text-sm text-text-muted mt-6 text-center">
            Already have an account?{" "}
            <Link to="/login" className="text-ink font-medium hover:text-amber-deep">
              Sign in
            </Link>
          </p>
        </div>
    </div>
  );
}
