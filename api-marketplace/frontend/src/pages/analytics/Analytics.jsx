import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Analytics() {
  const [summary, setSummary] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [apiData, setApiData] = useState([]);
  const [endpointData, setEndpointData] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        summaryResponse,
        dailyResponse,
        apisResponse,
        endpointsResponse,
      ] = await Promise.all([
        api.get("/analytics/usage"),
        api.get("/analytics/daily", {
          params: { days: 30 },
        }),
        api.get("/analytics/apis"),
        api.get("/analytics/endpoints"),
      ]);

      setSummary(summaryResponse.data || null);

      setDailyData(
        Array.isArray(dailyResponse.data)
          ? dailyResponse.data
          : []
      );

      setApiData(
        Array.isArray(apisResponse.data)
          ? apisResponse.data
          : []
      );

      setEndpointData(
        Array.isArray(endpointsResponse.data)
          ? endpointsResponse.data
          : []
      );
    } catch (error) {
      console.error("Analytics error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load usage analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatNumber = (value) => {
    return Number(value || 0).toLocaleString();
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading analytics...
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
            Usage Analytics
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor your API requests and usage performance.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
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

      {/* Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Requests
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {formatNumber(summary?.total_requests)}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Total API requests
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Successful
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {formatNumber(summary?.successful_requests)}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Successful requests
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Failed
          </p>

          <h2 className="mt-3 text-3xl font-bold text-red-600">
            {formatNumber(summary?.failed_requests)}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Failed requests
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Error Rate
          </p>

          <h2 className="mt-3 text-3xl font-bold text-orange-600">
            {Number(summary?.error_rate || 0).toFixed(2)}%
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Request error rate
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Avg Response Time
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            {Number(
              summary?.average_response_time_ms || 0
            ).toFixed(0)}

            <span className="ml-1 text-base font-medium text-slate-400">
              ms
            </span>
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Average response time
          </p>
        </div>
      </div>

      {/* Daily Requests Chart */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Requests Per Day
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            API request activity for the last 30 days.
          </p>
        </div>

        {dailyData.length === 0 ? (
          <div className="flex h-72 items-center justify-center">
            <p className="text-sm text-slate-500">
              No daily usage data available.
            </p>
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="total_requests"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* API Usage + Endpoint Usage */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* API Usage */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              Requests by API
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Request volume across your accessible APIs.
            </p>
          </div>

          {apiData.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-slate-500">
                No API usage data available.
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart data={apiData}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis
                    dataKey="api_name"
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Bar
                    dataKey="total_requests"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Endpoint Usage */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              Requests by Endpoint
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Usage across API endpoints.
            </p>
          </div>

          {endpointData.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-slate-500">
                No endpoint usage data available.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {endpointData.map((item) => (
                <div
                  key={item.endpoint_id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-blue-100 px-2 py-1 text-xs font-bold text-blue-700">
                      {item.method}
                    </span>

                    <span className="font-mono text-sm text-slate-700">
                      {item.path}
                    </span>
                  </div>

                  <span className="text-sm font-bold text-slate-900">
                    {formatNumber(item.total_requests)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Analytics;