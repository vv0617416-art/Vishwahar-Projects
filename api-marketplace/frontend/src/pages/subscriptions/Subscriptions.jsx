import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("access_token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/subscriptions/", {
        headers,
      });

      setSubscriptions(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      console.error("Subscriptions error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load subscriptions"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const activeCount = useMemo(
    () =>
      subscriptions.filter(
        (item) =>
          String(item.status).toUpperCase() === "ACTIVE"
      ).length,
    [subscriptions]
  );

  const pendingCount = useMemo(
    () =>
      subscriptions.filter(
        (item) =>
          String(item.status).toUpperCase() === "PENDING"
      ).length,
    [subscriptions]
  );

  const cancelledCount = useMemo(
    () =>
      subscriptions.filter(
        (item) =>
          String(item.status).toUpperCase() === "CANCELLED"
      ).length,
    [subscriptions]
  );

  const handleCancel = async (subscriptionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this subscription?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancellingId(subscriptionId);
      setError("");
      setSuccess("");

      await api.delete(
        `/subscriptions/${subscriptionId}`,
        {
          headers,
        }
      );

      setSuccess(
        "Subscription cancelled successfully."
      );

      await fetchSubscriptions();
    } catch (error) {
      console.error("Cancel subscription error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to cancel subscription"
      );
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusClass = (status) => {
    const normalizedStatus = String(
      status || ""
    ).toUpperCase();

    if (normalizedStatus === "ACTIVE") {
      return "bg-green-100 text-green-700";
    }

    if (normalizedStatus === "PENDING") {
      return "bg-yellow-100 text-yellow-700";
    }

    if (
      normalizedStatus === "CANCELLED" ||
      normalizedStatus === "CANCELED"
    ) {
      return "bg-red-100 text-red-700";
    }

    if (normalizedStatus === "EXPIRED") {
      return "bg-slate-100 text-slate-600";
    }

    return "bg-blue-100 text-blue-700";
  };

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading subscriptions...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Developer Portal
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Subscriptions
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your API subscriptions and access.
          </p>
        </div>

        <button
          onClick={fetchSubscriptions}
          className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">
            {success}
          </p>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Subscriptions
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {subscriptions.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            All your subscriptions
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {activeCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Currently active
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Pending
          </p>

          <h2 className="mt-3 text-3xl font-bold text-yellow-600">
            {pendingCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Awaiting activation
          </p>
        </div>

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

      {/* Subscription List */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-7 py-5">
          <h2 className="text-xl font-bold text-slate-900">
            My Subscriptions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View and manage your subscribed APIs.
          </p>
        </div>

        {subscriptions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
              ◇
            </div>

            <h3 className="mt-5 text-lg font-semibold text-slate-800">
              No Subscriptions Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              You have not subscribed to any APIs yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    ID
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

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {subscriptions.map((subscription) => {
                  const isActive =
                    String(
                      subscription.status || ""
                    ).toUpperCase() === "ACTIVE";

                  return (
                    <tr
                      key={subscription.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                        #{subscription.id}
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-semibold text-slate-900">
                          API #{subscription.api_id}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-medium text-slate-700">
                          Plan #{subscription.plan_id}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                            subscription.status
                          )}`}
                        >
                          {subscription.status || "-"}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {formatDate(
                          subscription.started_at
                        )}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {formatDate(
                          subscription.expires_at
                        )}
                      </td>

                      <td className="px-6 py-5 text-right">
                        {isActive ? (
                          <button
                            onClick={() =>
                              handleCancel(
                                subscription.id
                              )
                            }
                            disabled={
                              cancellingId ===
                              subscription.id
                            }
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {cancellingId ===
                            subscription.id
                              ? "Cancelling..."
                              : "Cancel"}
                          </button>
                        ) : (
                          <span className="text-sm text-slate-400">
                            -
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Subscriptions;