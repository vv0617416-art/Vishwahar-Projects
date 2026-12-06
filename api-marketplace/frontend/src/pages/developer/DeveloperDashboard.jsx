import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function DeveloperDashboard() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [dailyUsage, setDailyUsage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [subscriptionsResponse, dailyResponse] =
        await Promise.all([
          api.get("/subscriptions/", {
            headers,
          }),
          api.get("/analytics/daily", {
            headers,
          }),
        ]);

      setSubscriptions(
        Array.isArray(subscriptionsResponse.data)
          ? subscriptionsResponse.data
          : []
      );

      setDailyUsage(
        Array.isArray(dailyResponse.data)
          ? dailyResponse.data
          : []
      );
    } catch (error) {
      console.error("Developer dashboard error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  const activeSubscriptions = useMemo(() => {
    return subscriptions.filter(
      (item) =>
        String(item.status || "").toUpperCase() === "ACTIVE"
    );
  }, [subscriptions]);

  const totalRequests = useMemo(() => {
    return dailyUsage.reduce(
      (total, item) =>
        total + Number(item.total_requests || 0),
      0
    );
  }, [dailyUsage]);

  const failedRequests = useMemo(() => {
    return dailyUsage.reduce(
      (total, item) =>
        total + Number(item.failed_requests || 0),
      0
    );
  }, [dailyUsage]);

  const successfulRequests = useMemo(() => {
    return dailyUsage.reduce(
      (total, item) =>
        total + Number(item.successful_requests || 0),
      0
    );
  }, [dailyUsage]);

  const averageResponseTime = useMemo(() => {
    const responseItems = dailyUsage.filter(
      (item) => item.average_response_time !== undefined
    );

    if (responseItems.length === 0) {
      return 0;
    }

    const total = responseItems.reduce(
      (sum, item) =>
        sum + Number(item.average_response_time || 0),
      0
    );

    return Math.round(total / responseItems.length);
  }, [dailyUsage]);

  const chartData = useMemo(() => {
    return dailyUsage.map((item) => ({
      date:
        item.date ||
        item.request_date ||
        item.day ||
        "-",
      requests: Number(item.total_requests || 0),
    }));
  }, [dailyUsage]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading developer dashboard...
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
            Developer Portal
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Developer Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor your API subscriptions, usage and
            performance.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {/* Active APIs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Active APIs
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {activeSubscriptions.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-xl text-blue-600">
              ◈
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            APIs currently available to you
          </p>
        </div>

        {/* Active Subscriptions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Active Subscriptions
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {activeSubscriptions.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-xl text-green-600">
              ✓
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Currently active subscriptions
          </p>
        </div>

        {/* Total Requests */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                API Requests
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {totalRequests}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-xl text-purple-600">
              ↗
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Requests recorded in the available period
          </p>
        </div>

        {/* Failed Requests */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Failed Requests
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {failedRequests}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-xl text-red-600">
              !
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Requests that returned an error
          </p>
        </div>
      </div>

      {/* Secondary Statistics */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">

        {/* Successful Requests */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Successful Requests
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            {successfulRequests}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Successfully processed API requests
          </p>
        </div>

        {/* Average Response Time */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Average Response Time
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            {averageResponseTime} ms
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Average recorded response time
          </p>
        </div>

        {/* Rate Limit */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Rate Limit
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            Plan Based
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Limits are enforced by the backend
          </p>
        </div>
      </div>

      {/* Usage Chart */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Requests Per Day
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Daily API request activity.
          </p>
        </div>

        {chartData.length === 0 ? (
          <div className="flex h-80 items-center justify-center rounded-xl bg-slate-50">
            <p className="text-sm text-slate-500">
              No usage data available.
            </p>
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 0,
                  bottom: 10,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="date" />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="requests"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Subscriptions */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-7 py-5">
          <h2 className="text-xl font-bold text-slate-900">
            Active Subscriptions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            APIs you are currently subscribed to.
          </p>
        </div>

        {activeSubscriptions.length === 0 ? (
          <div className="p-10 text-center">
            <div className="text-4xl">◇</div>

            <h3 className="mt-4 text-lg font-semibold text-slate-800">
              No Active Subscriptions
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Subscribe to an API from the marketplace to
              start using it.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activeSubscriptions.map((subscription) => (
              <div
                key={subscription.id}
                className="flex flex-col gap-4 px-7 py-5 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    API #{subscription.api_id}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Plan #{subscription.plan_id}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    {subscription.status}
                  </span>

                  <span className="text-sm text-slate-500">
                    Subscription #{subscription.id}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default DeveloperDashboard;