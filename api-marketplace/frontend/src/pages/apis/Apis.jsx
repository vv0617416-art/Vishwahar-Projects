import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Apis() {
  const navigate = useNavigate();

  const [apis, setApis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("access_token");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchApis = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/apis/", authConfig);

      setApis(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("API Management error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load APIs"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApis();
  }, []);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (apiId) => {
    try {
      clearMessages();
      setActionLoading(`submit-${apiId}`);

      await api.post(
        `/apis/${apiId}/submit`,
        {},
        authConfig
      );

      setSuccess("API submitted for review successfully.");
      await fetchApis();
    } catch (error) {
      console.error("Submit API error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to submit API for review."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handlePublish = async (apiId) => {
    try {
      clearMessages();
      setActionLoading(`publish-${apiId}`);

      await api.post(
        `/apis/${apiId}/publish`,
        {},
        authConfig
      );

      setSuccess("API published successfully.");
      await fetchApis();
    } catch (error) {
      console.error("Publish API error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to publish API."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (apiId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this API?"
    );

    if (!confirmed) {
      return;
    }

    try {
      clearMessages();
      setActionLoading(`delete-${apiId}`);

      await api.delete(
        `/apis/${apiId}`,
        authConfig
      );

      setSuccess("API deleted successfully.");
      await fetchApis();
    } catch (error) {
      console.error("Delete API error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to delete API."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const publishedApis = apis.filter(
    (item) => item.status === "PUBLISHED"
  ).length;

  const draftApis = apis.filter(
    (item) => item.status === "DRAFT"
  ).length;

  const approvedApis = apis.filter(
    (item) => item.status === "APPROVED"
  ).length;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading API Management...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Provider Portal
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            API Management
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your APIs, versions, endpoints and pricing plans.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              clearMessages();
              fetchApis();
            }}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={() => navigate("/apis/create")}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Create API
          </button>
        </div>
      </div>

      {/* Success */}
      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">
            {success}
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {apis.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            APIs managed by you
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Published
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {publishedApis}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Published APIs
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Approved
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            {approvedApis}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Approved APIs
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Draft
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-700">
            {draftApis}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            APIs in draft
          </p>
        </div>
      </div>

      {/* API List */}
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">
          My APIs
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          View and manage all APIs created by your organization.
        </p>
      </div>

      {apis.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
            ◈
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No APIs Found
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            You have not created any APIs yet. Create your first API
            to start publishing on the marketplace.
          </p>

          <button
            type="button"
            onClick={() => navigate("/apis/create")}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Create Your First API
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {apis.map((apiItem) => (
            <div
              key={apiItem.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-xl font-bold text-blue-600">
                  ◈
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    apiItem.status === "PUBLISHED"
                      ? "bg-green-100 text-green-700"
                      : apiItem.status === "APPROVED"
                      ? "bg-blue-100 text-blue-700"
                      : apiItem.status === "DRAFT"
                      ? "bg-slate-100 text-slate-600"
                      : apiItem.status === "SUBMITTED"
                      ? "bg-yellow-100 text-yellow-700"
                      : apiItem.status === "ADMIN_REVIEW"
                      ? "bg-orange-100 text-orange-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {apiItem.status || "UNKNOWN"}
                </span>
              </div>

              {/* API Details */}
              <div className="mt-5">
                <h3 className="text-xl font-bold text-slate-900">
                  {apiItem.name}
                </h3>

                <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-500">
                  {apiItem.description ||
                    "No description available."}
                </p>
              </div>

              {/* Information */}
              <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    API ID
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    #{apiItem.id}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Category
                  </span>

                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {apiItem.category || "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-slate-500">
                    Slug
                  </span>

                  <span className="max-w-[220px] truncate rounded-md bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700">
                    {apiItem.slug}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Status
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    {apiItem.status}
                  </span>
                </div>
              </div>

              {/* Main Actions */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/apis/${apiItem.id}`)
                  }
                  className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  View API
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/apis/${apiItem.id}/versions`)
                  }
                  className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Manage
                </button>
              </div>

              {/* Workflow Actions */}
              <div className="mt-3 grid grid-cols-1 gap-3">
                {apiItem.status === "DRAFT" && (
                  <button
                    type="button"
                    disabled={
                      actionLoading === `submit-${apiItem.id}`
                    }
                    onClick={() =>
                      handleSubmit(apiItem.id)
                    }
                    className="rounded-lg bg-amber-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ===
                    `submit-${apiItem.id}`
                      ? "Submitting..."
                      : "Submit for Review"}
                  </button>
                )}

                {apiItem.status === "SUBMITTED" && (
                  <div className="rounded-lg bg-yellow-50 px-4 py-3 text-center text-sm font-medium text-yellow-700">
                    Waiting for Admin Review
                  </div>
                )}

                {apiItem.status === "ADMIN_REVIEW" && (
                  <div className="rounded-lg bg-orange-50 px-4 py-3 text-center text-sm font-medium text-orange-700">
                    Under Admin Review
                  </div>
                )}

                {apiItem.status === "APPROVED" && (
                  <button
                    type="button"
                    disabled={
                      actionLoading === `publish-${apiItem.id}`
                    }
                    onClick={() =>
                      handlePublish(apiItem.id)
                    }
                    className="rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ===
                    `publish-${apiItem.id}`
                      ? "Publishing..."
                      : "Publish API"}
                  </button>
                )}

                {apiItem.status !== "PUBLISHED" && (
                  <button
                    type="button"
                    disabled={
                      actionLoading === `delete-${apiItem.id}`
                    }
                    onClick={() =>
                      handleDelete(apiItem.id)
                    }
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ===
                    `delete-${apiItem.id}`
                      ? "Deleting..."
                      : "Delete API"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default Apis;