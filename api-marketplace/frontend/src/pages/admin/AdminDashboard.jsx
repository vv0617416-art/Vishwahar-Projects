import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [publishedApis, setPublishedApis] = useState([]);
  const [reviewApis, setReviewApis] = useState([]);
  const [approvedApis, setApprovedApis] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const getConfig = () => {
    const token = localStorage.getItem("access_token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const loadDashboard = async () => {
    try {
      setError("");

      const config = getConfig();

      const [
        dashboardResponse,
        publishedResponse,
        reviewResponse,
        approvedResponse,
      ] = await Promise.all([
        api.get("/admin/dashboard", config),
        api.get("/admin/apis/published", config),
        api.get("/admin/apis/review", config),
        api.get("/admin/apis/approved", config),
      ]);

      setDashboard(dashboardResponse.data);
      setPublishedApis(publishedResponse.data);
      setReviewApis(reviewResponse.data);
      setApprovedApis(approvedResponse.data);
    } catch (error) {
      console.error("Dashboard error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load admin dashboard"
      );
    }
  };

  const handleAction = async (apiId, action, successMessage) => {
    try {
      setError("");
      setSuccess("");
      setActionLoading(`${action}-${apiId}`);

      const config = getConfig();

      await api.post(
        `/apis/${apiId}/${action}`,
        {},
        config
      );

      setSuccess(successMessage);

      await loadDashboard();
    } catch (error) {
      console.error(`${action} API error:`, error);

      setError(
        error.response?.data?.detail ||
          `Failed to ${action} API`
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleReview = (apiId) => {
    handleAction(
      apiId,
      "review",
      "API moved to admin review successfully."
    );
  };

  const handleApprove = (apiId) => {
    handleAction(
      apiId,
      "approve",
      "API approved successfully."
    );
  };

  const handleReject = (apiId) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this API?"
    );

    if (!confirmed) {
      return;
    }

    handleAction(
      apiId,
      "reject",
      "API rejected successfully."
    );
  };

  if (error && !dashboard) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          {error}
        </div>
      </DashboardLayout>
    );
  }

  if (!dashboard) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="text-slate-500">
            Loading dashboard...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-slate-500">
          Monitor and manage the API Marketplace platform.
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">
            {success}
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

        {/* Total APIs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {dashboard.total_apis}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            All registered APIs
          </p>
        </div>

        {/* Draft APIs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Draft APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {dashboard.draft_apis}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            APIs in draft status
          </p>
        </div>

        {/* Submitted APIs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Submitted APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {dashboard.submitted_apis}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Waiting for review
          </p>
        </div>

        {/* Admin Review */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Admin Review
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {dashboard.admin_review_apis}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            APIs under admin review
          </p>
        </div>

        {/* Approved APIs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Approved APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {dashboard.approved_apis}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Approved and ready
          </p>
        </div>

        {/* Published APIs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Published APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {dashboard.published_apis}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Currently published
          </p>
        </div>
      </div>

      {/* APIs for Review */}
      <section className="mt-8">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">
            APIs for Review
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            APIs waiting for administrator review.
          </p>
        </div>

        {reviewApis.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-slate-500">
              No APIs pending review.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {reviewApis.map((apiItem) => (
              <div
                key={apiItem.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {apiItem.name}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                          {apiItem.description}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                        {apiItem.status}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs text-slate-400">
                          API ID
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          #{apiItem.id}
                        </p>
                      </div>

                      <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs text-slate-400">
                          Category
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {apiItem.category || "-"}
                        </p>
                      </div>

                      <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs text-slate-400">
                          Slug
                        </p>

                        <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                          {apiItem.slug || "-"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex w-full flex-col gap-2 lg:w-44">
                    {apiItem.status === "SUBMITTED" && (
                      <button
                        type="button"
                        disabled={
                          actionLoading ===
                          `review-${apiItem.id}`
                        }
                        onClick={() =>
                          handleReview(apiItem.id)
                        }
                        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {actionLoading ===
                        `review-${apiItem.id}`
                          ? "Reviewing..."
                          : "Move to Review"}
                      </button>
                    )}

                    {apiItem.status === "ADMIN_REVIEW" && (
                      <>
                        <button
                          type="button"
                          disabled={
                            actionLoading ===
                            `approve-${apiItem.id}`
                          }
                          onClick={() =>
                            handleApprove(apiItem.id)
                          }
                          className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {actionLoading ===
                          `approve-${apiItem.id}`
                            ? "Approving..."
                            : "Approve"}
                        </button>

                        <button
                          type="button"
                          disabled={
                            actionLoading ===
                            `reject-${apiItem.id}`
                          }
                          onClick={() =>
                            handleReject(apiItem.id)
                          }
                          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {actionLoading ===
                          `reject-${apiItem.id}`
                            ? "Rejecting..."
                            : "Reject"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Approved APIs */}
      <section className="mt-8">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">
            Approved APIs
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            APIs that have been approved.
          </p>
        </div>

        {approvedApis.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-slate-500">
              No approved APIs.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {approvedApis.map((apiItem) => (
              <div
                key={apiItem.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {apiItem.name}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {apiItem.description}
                    </p>
                  </div>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    {apiItem.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Published APIs */}
      <section className="mt-8">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">
            Published APIs
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            APIs currently available on the marketplace.
          </p>
        </div>

        {publishedApis.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-slate-500">
              No published APIs.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {publishedApis.map((apiItem) => (
              <div
                key={apiItem.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {apiItem.name}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {apiItem.description}
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                    {apiItem.status}
                  </span>
                </div>

                <div className="mt-5 space-y-2 border-t border-slate-100 pt-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">
                      Category
                    </span>

                    <span className="font-medium text-slate-800">
                      {apiItem.category}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">
                      Slug
                    </span>

                    <span className="font-medium text-slate-800">
                      {apiItem.slug}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default AdminDashboard;