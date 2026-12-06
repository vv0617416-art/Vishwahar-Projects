import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Developers() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  const fetchDevelopers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/subscriptions/provider/developers",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSubscriptions(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error(
        "Provider developers error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load developers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevelopers();
  }, []);

  const activeSubscriptions = subscriptions.filter(
    (item) =>
      String(item.status || "").toUpperCase() ===
      "ACTIVE"
  );

  const pendingSubscriptions = subscriptions.filter(
    (item) =>
      String(item.status || "").toUpperCase() ===
      "PENDING"
  );

  const cancelledSubscriptions = subscriptions.filter(
    (item) =>
      String(item.status || "").toUpperCase() ===
      "CANCELLED"
  );

  /*
   * Count unique developers
   */
  const uniqueDevelopers = new Set(
    subscriptions.map(
      (item) => item.developer_id
    )
  ).size;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading developers...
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
            Provider Portal
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Developers
          </h1>

          <p className="mt-2 text-slate-500">
            View developers subscribed to your APIs.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDevelopers}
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

      {/* ================= STATISTICS ================= */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Developers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Developers
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {uniqueDevelopers}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Developers using your APIs
          </p>
        </div>

        {/* Active */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Subscriptions
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {activeSubscriptions.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Currently active
          </p>
        </div>

        {/* Pending */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Pending
          </p>

          <h2 className="mt-3 text-3xl font-bold text-yellow-600">
            {pendingSubscriptions.length}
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
            {cancelledSubscriptions.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Cancelled subscriptions
          </p>
        </div>
      </div>

      {/* ================= DEVELOPER SUBSCRIPTIONS ================= */}
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">
          Developer Subscriptions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Developers subscribed to APIs managed by your organization.
        </p>
      </div>

      {subscriptions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
            ♙
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No Developers Found
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            No developers have subscribed to your APIs yet.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px]">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Subscription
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
                    {/* Subscription ID */}
                    <td className="px-6 py-5">
                      <span className="font-semibold text-slate-800">
                        #{subscription.id}
                      </span>
                    </td>

                    {/* Developer */}
                    <td className="px-6 py-5">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Developer #{subscription.developer_id}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Developer ID
                        </p>
                      </div>
                    </td>

                    {/* API */}
                    <td className="px-6 py-5">
                      <span className="text-sm font-medium text-slate-700">
                        API #{subscription.api_id}
                      </span>
                    </td>

                    {/* Plan */}
                    <td className="px-6 py-5">
                      <span className="text-sm text-slate-700">
                        Plan #{subscription.plan_id}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          String(
                            subscription.status || ""
                          ).toUpperCase() === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : String(
                                subscription.status || ""
                              ).toUpperCase() === "PENDING"
                            ? "bg-yellow-100 text-yellow-700"
                            : String(
                                subscription.status || ""
                              ).toUpperCase() === "CANCELLED"
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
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
    </DashboardLayout>
  );
}

export default Developers;