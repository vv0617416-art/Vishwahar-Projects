import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function AdminAnalytics() {
  const [usage, setUsage] = useState(null);
  const [daily, setDaily] = useState([]);
  const [apis, setApis] = useState([]);
  const [developers, setDevelopers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        usageResponse,
        dailyResponse,
        apisResponse,
        developersResponse,
      ] = await Promise.all([
        api.get("/analytics/usage", {
          headers: authHeaders,
        }),

        api.get("/analytics/daily", {
          headers: authHeaders,
          params: {
            days: 30,
          },
        }),

        api.get("/analytics/apis", {
          headers: authHeaders,
        }),

        api.get("/analytics/developers", {
          headers: authHeaders,
        }),
      ]);

      setUsage(usageResponse.data);

      setDaily(
        Array.isArray(dailyResponse.data)
          ? dailyResponse.data
          : []
      );

      setApis(
        Array.isArray(apisResponse.data)
          ? apisResponse.data
          : []
      );

      setDevelopers(
        Array.isArray(developersResponse.data)
          ? developersResponse.data
          : []
      );
    } catch (error) {
      console.error(
        "Admin analytics error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load platform analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  /* ============================================================
     HELPERS
  ============================================================ */

  const getValue = (object, keys, fallback = 0) => {
    if (!object) {
      return fallback;
    }

    for (const key of keys) {
      if (
        object[key] !== undefined &&
        object[key] !== null
      ) {
        return object[key];
      }
    }

    return fallback;
  };

  const totalRequests = Number(
    getValue(usage, [
      "total_requests",
      "requests",
      "total",
    ])
  );

  const successfulRequests = Number(
    getValue(usage, [
      "successful_requests",
      "success_requests",
      "successful",
    ])
  );

  const failedRequests = Number(
    getValue(usage, [
      "failed_requests",
      "failure_requests",
      "failed",
    ])
  );

  const averageResponseTime = Number(
    getValue(usage, [
      "average_response_time",
      "avg_response_time",
      "avg_response_time_ms",
    ])
  );

  const errorRate = Number(
    getValue(usage, [
      "error_rate",
    ])
  );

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
              Loading platform analytics...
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
            Platform Analytics
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor API requests, usage, performance and developers
            across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAnalytics}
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

      {/* ================= SUMMARY ================= */}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {/* APIs */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {apis.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            APIs with usage data
          </p>
        </div>

        {/* Requests */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Requests
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            {totalRequests.toLocaleString()}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Platform API requests
          </p>
        </div>

        {/* Successful */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Successful
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {successfulRequests.toLocaleString()}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Successful requests
          </p>
        </div>

        {/* Failed */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Failed
          </p>

          <h2 className="mt-3 text-3xl font-bold text-red-600">
            {failedRequests.toLocaleString()}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Failed requests
          </p>
        </div>

        {/* Error Rate */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Error Rate
          </p>

          <h2 className="mt-3 text-3xl font-bold text-orange-600">
            {errorRate.toFixed(2)}%
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Overall error rate
          </p>
        </div>
      </div>

      {/* ================= PERFORMANCE ================= */}

      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Platform Performance
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Average response time across platform API requests.
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 px-8 py-5 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Average Response Time
            </p>

            <p className="mt-2 text-3xl font-bold text-blue-700">
              {averageResponseTime.toFixed(2)} ms
            </p>
          </div>
        </div>
      </div>

      {/* ================= DAILY REQUESTS ================= */}

      <div className="mb-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-7">
          <h2 className="text-xl font-bold text-slate-900">
            Daily Requests
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            API request activity for the last 30 days.
          </p>
        </div>

        {daily.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-xl text-slate-500">
              ▥
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              No Daily Data
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              No daily request statistics are available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Date
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Requests
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Successful
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Failed
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {daily.map((item, index) => {
                  const date =
                    item.date ||
                    item.day ||
                    item.request_date ||
                    "-";

                  const requests = Number(
                    item.total_requests ??
                      item.requests ??
                      item.total ??
                      0
                  );

                  const successful = Number(
                    item.successful_requests ??
                      item.successful ??
                      0
                  );

                  const failed = Number(
                    item.failed_requests ??
                      item.failed ??
                      0
                  );

                  return (
                    <tr
                      key={`${date}-${index}`}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-slate-800">
                        {date}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        {requests.toLocaleString()}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-green-600">
                        {successful.toLocaleString()}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-red-600">
                        {failed.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ================= API ANALYTICS ================= */}

      <div className="mb-8">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            API Analytics
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Request and performance statistics for platform APIs.
          </p>
        </div>

        {apis.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <p className="text-sm text-slate-500">
              No API analytics available.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      API
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Requests
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Successful
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Failed
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Error Rate
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Avg Response
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {apis.map((item, index) => {
                    const requests = Number(
                      item.total_requests ??
                        item.requests ??
                        item.total ??
                        0
                    );

                    const successful = Number(
                      item.successful_requests ??
                        item.successful ??
                        0
                    );

                    const failed = Number(
                      item.failed_requests ??
                        item.failed ??
                        0
                    );

                    const apiErrorRate = Number(
                      item.error_rate ?? 0
                    );

                    const avgResponse = Number(
                      item.average_response_time ??
                        item.avg_response_time ??
                        item.avg_response_time_ms ??
                        0
                    );

                    return (
                      <tr
                        key={
                          item.api_id ||
                          item.id ||
                          index
                        }
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <p className="font-semibold text-slate-800">
                            {item.api_name ||
                              item.name ||
                              `API #${item.api_id || item.id}`}
                          </p>

                          {(item.api_id || item.id) && (
                            <p className="mt-1 text-xs text-slate-400">
                              #
                              {item.api_id ||
                                item.id}
                            </p>
                          )}
                        </td>

                        <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                          {requests.toLocaleString()}
                        </td>

                        <td className="px-6 py-5 text-sm font-semibold text-green-600">
                          {successful.toLocaleString()}
                        </td>

                        <td className="px-6 py-5 text-sm font-semibold text-red-600">
                          {failed.toLocaleString()}
                        </td>

                        <td className="px-6 py-5">
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                            {apiErrorRate.toFixed(2)}%
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm font-semibold text-slate-700">
                          {avgResponse.toFixed(2)} ms
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ================= DEVELOPER ANALYTICS ================= */}

      <div className="mb-8">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            Developer Usage
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Usage statistics grouped by developer.
          </p>
        </div>

        {developers.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <p className="text-sm text-slate-500">
              No developer usage data available.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Developer
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Requests
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Successful
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Failed
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {developers.map((item, index) => (
                    <tr
                      key={
                        item.developer_id ||
                        item.id ||
                        index
                      }
                      className="hover:bg-slate-50"
                    >
                      <td className="px-6 py-5">
                        <p className="font-semibold text-slate-800">
                          {item.developer_name ||
                            item.name ||
                            `Developer #${
                              item.developer_id ||
                              item.id ||
                              "-"
                            }`}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Developer #
                          {item.developer_id ||
                            item.id ||
                            "-"}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                        {Number(
                          item.total_requests ??
                            item.requests ??
                            item.total ??
                            0
                        ).toLocaleString()}
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-green-600">
                        {Number(
                          item.successful_requests ??
                            item.successful ??
                            0
                        ).toLocaleString()}
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-red-600">
                        {Number(
                          item.failed_requests ??
                            item.failed ??
                            0
                        ).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ================= INFORMATION ================= */}

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
        <h3 className="text-sm font-bold text-blue-900">
          Platform Analytics
        </h3>

        <p className="mt-2 text-sm leading-6 text-blue-700">
          This dashboard provides platform-level API usage,
          request performance, daily activity and developer
          usage statistics.
        </p>
      </div>
    </DashboardLayout>
  );
}

export default AdminAnalytics;