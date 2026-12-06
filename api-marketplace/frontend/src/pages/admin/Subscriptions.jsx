import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/subscriptions",
        {
          headers: authHeaders,
        }
      );

      setSubscriptions(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error(
        "Admin subscriptions error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load platform subscriptions"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  /* ============================================================
     STATUS COUNTS
  ============================================================ */

  const activeCount = subscriptions.filter(
    (item) =>
      String(item.status || "").toUpperCase() ===
      "ACTIVE"
  ).length;

  const pendingCount = subscriptions.filter(
    (item) =>
      String(item.status || "").toUpperCase() ===
      "PENDING"
  ).length;

  const cancelledCount = subscriptions.filter(
    (item) =>
      String(item.status || "").toUpperCase() ===
      "CANCELLED"
  ).length;

  /* ============================================================
     STATUS STYLE
  ============================================================ */

  const getStatusClass = (status) => {
    const value = String(
      status || ""
    ).toUpperCase();

    if (value === "ACTIVE") {
      return "bg-green-100 text-green-700";
    }

    if (value === "PENDING") {
      return "bg-yellow-100 text-yellow-700";
    }

    if (value === "CANCELLED") {
      return "bg-red-100 text-red-700";
    }

    return "bg-slate-100 text-slate-600";
  };

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading platform subscriptions...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* ================= HEADER ================= */}

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Administration
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Subscriptions
          </h1>

          <p className="mt-2 text-slate-500">
            View API subscriptions across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSubscriptions}
          className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {/* ================= ERROR ================= */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* ================= SUMMARY CARDS ================= */}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Subscriptions
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {subscriptions.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Platform subscriptions
          </p>
        </div>

        {/* Active */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {activeCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Active subscriptions
          </p>
        </div>

        {/* Pending */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Pending
          </p>

          <h2 className="mt-3 text-3xl font-bold text-yellow-600">
            {pendingCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Pending subscriptions
          </p>
        </div>

        {/* Cancelled */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Cancelled
          </p>

          <h2 className="mt-3 text-3xl font-bold text-red-600">
            {cancelledCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Cancelled subscriptions
          </p>
        </div>
      </div>

      {/* ================= SUBSCRIPTION LIST ================= */}

      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">
          All Subscriptions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Monitor subscription status and API plan information.
        </p>
      </div>

      {subscriptions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
            ◇
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No Subscriptions Found
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            There are currently no subscriptions available across
            the platform.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    ID
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Developer
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    API
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Plan
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Started
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Expires
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {subscriptions.map((subscription) => (
                  <tr
                    key={subscription.id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* ID */}

                    <td className="px-6 py-5">
                      <span className="font-semibold text-slate-800">
                        #{subscription.id}
                      </span>
                    </td>

                    {/* Developer */}

                    <td className="px-6 py-5">
                      <div>
                        <p className="font-semibold text-slate-800">
                          Developer #
                          {subscription.developer_id}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Developer ID
                        </p>
                      </div>
                    </td>

                    {/* API */}

                    <td className="px-6 py-5">
                      <div>
                        <p className="font-semibold text-slate-800">
                          API #
                          {subscription.api_id}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          API ID
                        </p>
                      </div>
                    </td>

                    {/* Plan */}

                    <td className="px-6 py-5">
                      <div>
                        <p className="font-semibold text-slate-800">
                          Plan #
                          {subscription.plan_id}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          API plan
                        </p>
                      </div>
                    </td>

                    {/* Status */}

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                          subscription.status
                        )}`}
                      >
                        {subscription.status || "-"}
                      </span>
                    </td>

                    {/* Started */}

                    <td className="px-6 py-5">
                      <span className="text-sm text-slate-600">
                        {subscription.started_at
                          ? new Date(
                              subscription.started_at
                            ).toLocaleDateString()
                          : "-"}
                      </span>
                    </td>

                    {/* Expires */}

                    <td className="px-6 py-5">
                      <span className="text-sm text-slate-600">
                        {subscription.expires_at
                          ? new Date(
                              subscription.expires_at
                            ).toLocaleDateString()
                          : "-"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= INFORMATION ================= */}

      <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-6">
        <h3 className="text-sm font-bold text-blue-900">
          Platform Subscriptions
        </h3>

        <p className="mt-2 text-sm leading-6 text-blue-700">
          This page displays subscriptions across the platform,
          including developer, API, plan and subscription status
          information.
        </p>
      </div>
    </DashboardLayout>
  );
}

export default Subscriptions;