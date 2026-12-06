import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ApiDetails() {
  const { apiId } = useParams();
  const navigate = useNavigate();

  const [apiData, setApiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchApi();
  }, [apiId]);

  const fetchApi = async () => {
    try {
      const token = localStorage.getItem("access_token");

      const response = await api.get(`/apis/${apiId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setApiData(response.data);
    } catch (error) {
      console.error("API details error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API details"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="text-slate-500">
            Loading API details...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          {error}
        </div>
      </DashboardLayout>
    );
  }

  if (!apiData) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-500">
            API not found.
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
            onClick={() => navigate("/provider")}
            className="mb-4 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to My APIs
          </button>

          <h1 className="text-3xl font-bold text-slate-900">
            {apiData.name}
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your API configuration and versions.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() =>
              navigate(`/apis/${apiId}/versions`)
            }
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Manage Versions
          </button>
        </div>

      </div>

      {/* API Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Main Information */}
        <div className="lg:col-span-2">

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

            <div className="mb-6 flex items-start justify-between">

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  API Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Basic information about this API.
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  apiData.status === "PUBLISHED"
                    ? "bg-green-100 text-green-700"
                    : apiData.status === "APPROVED"
                    ? "bg-blue-100 text-blue-700"
                    : apiData.status === "DRAFT"
                    ? "bg-slate-100 text-slate-600"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {apiData.status}
              </span>

            </div>

            <div className="space-y-5">

              {/* API Name */}
              <div>
                <p className="text-sm font-medium text-slate-500">
                  API Name
                </p>

                <p className="mt-1 text-base font-semibold text-slate-900">
                  {apiData.name}
                </p>
              </div>

              {/* Description */}
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Description
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-700">
                  {apiData.description ||
                    "No description available."}
                </p>
              </div>

              {/* API Details */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Category */}
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Category
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {apiData.category}
                  </p>
                </div>

                {/* API ID */}
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    API ID
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    #{apiData.id}
                  </p>
                </div>

                {/* Slug */}
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Slug
                  </p>

                  <p className="mt-1 break-all rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm text-slate-700">
                    {apiData.slug}
                  </p>
                </div>

                {/* Status */}
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Status
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {apiData.status}
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>

        {/* Quick Actions */}
        <div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold text-slate-900">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage this API.
            </p>

            <div className="mt-6 space-y-3">

              {/* API Versions */}
              <button
                onClick={() =>
                  navigate(`/apis/${apiId}/versions`)
                }
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <span className="mr-3">◌</span>
                API Versions
              </button>

              {/* Endpoints */}
              <button
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-slate-200 px-4 py-3 text-left text-sm font-semibold text-slate-400"
              >
                <span className="mr-3">↗</span>
                Endpoints
              </button>

              {/* API Plans */}
              <button
                onClick={() =>
                  navigate(`/apis/${apiId}/plans`)
                }
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <span className="mr-3">◇</span>
                API Plans
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* Summary */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

        <h2 className="text-xl font-bold text-slate-900">
          API Summary
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Use the API management options above to manage
          versions, endpoints, and plans.
        </p>

      </div>

    </DashboardLayout>
  );
}

export default ApiDetails;