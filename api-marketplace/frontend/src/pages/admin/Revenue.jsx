import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Revenue() {
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const fetchRevenue = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/revenue",
        {
          headers: authHeaders,
        }
      );

      setRevenue(response.data);
    } catch (error) {
      console.error(
        "Admin revenue error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load platform revenue"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRevenue();
  }, []);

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
              Loading platform revenue...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  /* ============================================================
     VALUES
  ============================================================ */

  const totalSubscriptions =
    revenue?.total_subscriptions ?? 0;

  const activeSubscriptions =
    revenue?.active_subscriptions ?? 0;

  const pendingSubscriptions =
    revenue?.pending_subscriptions ?? 0;

  const cancelledSubscriptions =
    revenue?.cancelled_subscriptions ?? 0;

  const activeSubscriptionValue =
    Number(
      revenue?.active_subscription_value ?? 0
    );

  const pendingSubscriptionValue =
    Number(
      revenue?.pending_subscription_value ?? 0
    );

  const totalSubscriptionValue =
    activeSubscriptionValue +
    pendingSubscriptionValue;

  /* ============================================================
     PAGE
  ============================================================ */

  return (
    <DashboardLayout>
      {/* ================= HEADER ================= */}

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Administration
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Revenue
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor subscription revenue across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchRevenue}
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

      {/* ================= REVENUE CARDS ================= */}

      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {/* Active Revenue */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Subscription Value
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            ₹
            {activeSubscriptionValue.toLocaleString(
              "en-IN",
              {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }
            )}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Value from active subscriptions
          </p>
        </div>

        {/* Pending Value */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Pending Subscription Value
          </p>

          <h2 className="mt-3 text-3xl font-bold text-yellow-600">
            ₹
            {pendingSubscriptionValue.toLocaleString(
              "en-IN",
              {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }
            )}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Value from pending subscriptions
          </p>
        </div>

        {/* Total Value */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Subscription Value
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            ₹
            {totalSubscriptionValue.toLocaleString(
              "en-IN",
              {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }
            )}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Active + pending value
          </p>
        </div>

        {/* Total Subscriptions */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Subscriptions
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {totalSubscriptions}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Platform subscriptions
          </p>
        </div>
      </div>

      {/* ================= SUBSCRIPTION STATUS ================= */}

      <div className="mb-8">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            Subscription Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Current subscription status across the platform.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Active */}

          <div className="rounded-2xl border border-green-100 bg-green-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700">
                  Active
                </p>

                <h3 className="mt-2 text-3xl font-bold text-green-800">
                  {activeSubscriptions}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl text-green-600 shadow-sm">
                ✓
              </div>
            </div>

            <p className="mt-4 text-xs text-green-700">
              Currently active subscriptions
            </p>
          </div>

          {/* Pending */}

          <div className="rounded-2xl border border-yellow-100 bg-yellow-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-700">
                  Pending
                </p>

                <h3 className="mt-2 text-3xl font-bold text-yellow-800">
                  {pendingSubscriptions}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl text-yellow-600 shadow-sm">
                ◷
              </div>
            </div>

            <p className="mt-4 text-xs text-yellow-700">
              Subscriptions awaiting payment
            </p>
          </div>

          {/* Cancelled */}

          <div className="rounded-2xl border border-red-100 bg-red-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-700">
                  Cancelled
                </p>

                <h3 className="mt-2 text-3xl font-bold text-red-800">
                  {cancelledSubscriptions}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl text-red-600 shadow-sm">
                ×
              </div>
            </div>

            <p className="mt-4 text-xs text-red-700">
              Cancelled subscriptions
            </p>
          </div>
        </div>
      </div>

      {/* ================= REVENUE SUMMARY ================= */}

      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Revenue Summary
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Subscription value breakdown for the platform.
          </p>
        </div>

        <div className="space-y-6">
          {/* Active Revenue */}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">
                Active Subscription Value
              </span>

              <span className="text-sm font-bold text-slate-800">
                ₹
                {activeSubscriptionValue.toLocaleString(
                  "en-IN",
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                )}
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-green-500"
                style={{
                  width: `${
                    totalSubscriptionValue > 0
                      ? Math.min(
                          (activeSubscriptionValue /
                            totalSubscriptionValue) *
                            100,
                          100
                        )
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </div>

          {/* Pending Revenue */}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">
                Pending Subscription Value
              </span>

              <span className="text-sm font-bold text-slate-800">
                ₹
                {pendingSubscriptionValue.toLocaleString(
                  "en-IN",
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                )}
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-yellow-500"
                style={{
                  width: `${
                    totalSubscriptionValue > 0
                      ? Math.min(
                          (pendingSubscriptionValue /
                            totalSubscriptionValue) *
                            100,
                          100
                        )
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= INFORMATION ================= */}

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
        <h3 className="text-sm font-bold text-blue-900">
          Revenue Information
        </h3>

        <p className="mt-2 text-sm leading-6 text-blue-700">
          The values shown here are calculated from API plan prices
          associated with active and pending subscriptions.
        </p>

        <p className="mt-2 text-xs leading-5 text-blue-600">
          These values represent subscription plan value and are not
          a direct Stripe payment transaction report.
        </p>
      </div>
    </DashboardLayout>
  );
}

export default Revenue;