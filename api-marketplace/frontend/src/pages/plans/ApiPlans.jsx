import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ApiPlans() {
  const { apiId } = useParams();
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    requests_per_month: "",
    requests_per_minute: "",
  });

  useEffect(() => {
    fetchPlans();
  }, [apiId]);

  const getConfig = () => {
    const token = localStorage.getItem("access_token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/apis/${apiId}/plans/`,
        getConfig()
      );

      setPlans(response.data);
    } catch (error) {
      console.error("Plans error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API plans"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      requests_per_month: "",
      requests_per_minute: "",
    });

    setEditingPlan(null);
    setShowForm(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setError("");
      setSuccess("");

      if (editingPlan) {
        setActionLoading(`update-${editingPlan.id}`);

        await api.put(
          `/apis/${apiId}/plans/${editingPlan.id}`,
          {
            name: formData.name,
            price: Number(formData.price),
            requests_per_month: Number(
              formData.requests_per_month
            ),
            requests_per_minute: Number(
              formData.requests_per_minute
            ),
          },
          getConfig()
        );

        setSuccess("API plan updated successfully.");
      } else {
        setActionLoading("create");

        await api.post(
          `/apis/${apiId}/plans/`,
          {
            name: formData.name,
            price: Number(formData.price),
            requests_per_month: Number(
              formData.requests_per_month
            ),
            requests_per_minute: Number(
              formData.requests_per_minute
            ),
          },
          getConfig()
        );

        setSuccess("API plan created successfully.");
      }

      resetForm();
      await fetchPlans();
    } catch (error) {
      console.error(
        editingPlan
          ? "Update plan error:"
          : "Create plan error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          (editingPlan
            ? "Failed to update API plan"
            : "Failed to create API plan")
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleGetPlan = async (planId) => {
    try {
      setError("");
      setSuccess("");
      setActionLoading(`get-${planId}`);

      const response = await api.get(
        `/apis/${apiId}/plans/${planId}`,
        getConfig()
      );

      const plan = response.data;

      setEditingPlan(plan);

      setFormData({
        name: plan.name || "",
        price: plan.price ?? "",
        requests_per_month:
          plan.requests_per_month ?? "",
        requests_per_minute:
          plan.requests_per_minute ?? "",
      });

      setShowForm(true);
    } catch (error) {
      console.error("Get plan error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load plan details"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (planId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this plan?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(`delete-${planId}`);

      await api.delete(
        `/apis/${apiId}/plans/${planId}`,
        getConfig()
      );

      setSuccess("API plan deleted successfully.");

      await fetchPlans();
    } catch (error) {
      console.error("Delete plan error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to delete API plan"
      );
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="text-slate-500">
            Loading API plans...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate(`/apis/${apiId}`)}
            className="mb-4 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to API
          </button>

          <h1 className="text-3xl font-bold text-slate-900">
            API Plans
          </h1>

          <p className="mt-2 text-slate-500">
            Manage pricing and usage plans for this API.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");

            if (showForm) {
              resetForm();
            } else {
              setEditingPlan(null);

              setFormData({
                name: "",
                price: "",
                requests_per_month: "",
                requests_per_minute: "",
              });

              setShowForm(true);
            }
          }}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          {showForm ? "Cancel" : "+ Add Plan"}
        </button>
      </div>

      {/* Success */}
      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          {success}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Create / Update Plan Form */}
      {showForm && (
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              {editingPlan
                ? "Update API Plan"
                : "Create API Plan"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {editingPlan
                ? "Update the pricing and usage limits."
                : "Add a pricing plan for your API."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Plan Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Plan Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Basic Plan"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Price */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Price
                </label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="499"
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Monthly Requests */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Requests Per Month
                </label>

                <input
                  type="number"
                  name="requests_per_month"
                  value={formData.requests_per_month}
                  onChange={handleChange}
                  placeholder="10000"
                  min="1"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Requests Per Minute */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Requests Per Minute
                </label>

                <input
                  type="number"
                  name="requests_per_minute"
                  value={formData.requests_per_minute}
                  onChange={handleChange}
                  placeholder="60"
                  min="1"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={actionLoading !== null}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {editingPlan
                  ? actionLoading ===
                    `update-${editingPlan.id}`
                    ? "Updating..."
                    : "Update Plan"
                  : actionLoading === "create"
                  ? "Creating..."
                  : "Create Plan"}
              </button>

              {editingPlan && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Plans */}
      {plans.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            No Plans Found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Create your first pricing plan for this API.
          </p>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Add Plan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* Plan Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {plan.name}
                  </h2>

                  <p className="mt-3 text-3xl font-bold text-blue-600">
                    ₹{plan.price}
                  </p>
                </div>

                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                  Plan
                </span>
              </div>

              {/* Plan Details */}
              <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Monthly Requests
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    {plan.requests_per_month?.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Requests / Minute
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    {plan.requests_per_minute}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Plan ID
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    #{plan.id}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex gap-2 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() =>
                    handleGetPlan(plan.id)
                  }
                  disabled={
                    actionLoading === `get-${plan.id}`
                  }
                  className="flex-1 rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {actionLoading === `get-${plan.id}`
                    ? "Loading..."
                    : "Edit"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDelete(plan.id)
                  }
                  disabled={
                    actionLoading ===
                    `delete-${plan.id}`
                  }
                  className="flex-1 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {actionLoading ===
                  `delete-${plan.id}`
                    ? "Deleting..."
                    : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default ApiPlans;