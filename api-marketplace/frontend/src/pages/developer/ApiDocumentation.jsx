import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ApiDocumentation() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const apiId = searchParams.get("api");

  const [apiData, setApiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("access_token");

  useEffect(() => {
    if (apiId) {
      fetchDocumentation();
    } else {
      setError("API ID is missing.");
      setLoading(false);
    }
  }, [apiId]);

  const fetchDocumentation = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/apis/${apiId}/documentation`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApiData(response.data);
    } catch (error) {
      console.error("Documentation error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API documentation"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (planId) => {
    try {
      setSubscribing(planId);
      setError("");
      setSuccess("");

      await api.post(
        "/subscriptions/",
        {
          api_id: Number(apiId),
          plan_id: planId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess(
        "Subscription created successfully."
      );

      setTimeout(() => {
        navigate("/developer/subscriptions");
      }, 1000);
    } catch (error) {
      console.error("Subscription error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to create subscription"
      );
    } finally {
      setSubscribing(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <p className="text-slate-500">
            Loading API documentation...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (error && !apiData) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>

          <button
            onClick={() =>
              navigate("/developer/marketplace")
            }
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Marketplace
          </button>
        </div>
      </DashboardLayout>
    );
  }

  if (!apiData) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-500">
            API documentation not found.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* HEADER */}
      <div className="mb-8">
        <button
          onClick={() =>
            navigate("/developer/marketplace")
          }
          className="mb-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          ← Back to Marketplace
        </button>

        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-600">
              API Documentation
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-900">
              {apiData.name}
            </h1>

            <p className="mt-2 max-w-3xl text-slate-500">
              {apiData.description ||
                "No description available."}
            </p>
          </div>

          <span className="w-fit rounded-full bg-green-100 px-4 py-2 text-xs font-semibold text-green-700">
            {apiData.status}
          </span>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* SUCCESS */}
      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">
            {success}
          </p>
        </div>
      )}

      {/* API INFORMATION */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          API Information
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              API ID
            </p>

            <p className="mt-2 text-lg font-bold text-slate-800">
              #{apiData.id}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Slug
            </p>

            <p className="mt-2 break-all font-mono text-sm font-semibold text-slate-800">
              {apiData.slug}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Category
            </p>

            <p className="mt-2 text-sm font-semibold text-slate-800">
              {apiData.category}
            </p>
          </div>
        </div>
      </div>

      {/* VERSIONS & ENDPOINTS */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            API Versions & Endpoints
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Available versions and endpoints for this API.
          </p>
        </div>

        {!apiData.versions ||
        apiData.versions.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-6 text-center">
            <p className="text-sm text-slate-500">
              No API versions available.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {apiData.versions.map((version) => (
              <div
                key={version.id}
                className="rounded-xl border border-slate-200"
              >
                <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50 p-5 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {version.version}
                    </h3>

                    <p className="mt-1 break-all font-mono text-xs text-slate-500">
                      {version.base_url}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      version.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : version.status === "DEPRECATED"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {version.status}
                  </span>
                </div>

                <div className="p-5">
                  <h4 className="mb-4 text-sm font-bold text-slate-800">
                    Endpoints
                  </h4>

                  {!version.endpoints ||
                  version.endpoints.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No endpoints available.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {version.endpoints.map((endpoint) => (
                        <div
                          key={endpoint.id}
                          className="rounded-lg border border-slate-200 p-4"
                        >
                          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <div className="flex items-center gap-3">
                              <span
                                className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                                  endpoint.method === "GET"
                                    ? "bg-blue-100 text-blue-700"
                                    : endpoint.method === "POST"
                                    ? "bg-green-100 text-green-700"
                                    : endpoint.method === "DELETE"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-yellow-100 text-yellow-700"
                                }`}
                              >
                                {endpoint.method}
                              </span>

                              <span className="font-mono text-sm font-semibold text-slate-800">
                                {endpoint.path}
                              </span>
                            </div>

                            {endpoint.authentication_required && (
                              <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                Authentication Required
                              </span>
                            )}
                          </div>

                          <p className="mt-3 text-sm text-slate-500">
                            {endpoint.description ||
                              "No description available."}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PRICING PLANS */}
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Pricing Plans
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Available subscription plans for this API.
          </p>
        </div>

        {!apiData.plans ||
        apiData.plans.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-6 text-center">
            <p className="text-sm text-slate-500">
              No active pricing plans available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {apiData.plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-slate-900">
                    {plan.name}
                  </h3>

                  <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                    ACTIVE
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold text-slate-900">
                  ₹{plan.price}
                </p>

                <div className="mt-5 space-y-3">
                  <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                    <span className="text-xs text-slate-500">
                      Monthly Requests
                    </span>

                    <span className="text-sm font-bold text-slate-800">
                      {plan.requests_per_month?.toLocaleString() ||
                        "-"}
                    </span>
                  </div>

                  <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                    <span className="text-xs text-slate-500">
                      Requests / Minute
                    </span>

                    <span className="text-sm font-bold text-slate-800">
                      {plan.requests_per_minute || "-"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={
                    subscribing === plan.id
                  }
                  onClick={() =>
                    handleSubscribe(plan.id)
                  }
                  className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {subscribing === plan.id
                    ? "Subscribing..."
                    : "Subscribe"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default ApiDocumentation;