import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ApiUsage() {
  const [apis, setApis] = useState([]);
  const [usageData, setUsageData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const fetchUsage = async () => {
    try {
      setLoading(true);
      setError("");

      const apisResponse = await api.get("/apis/", {
        headers: authHeaders,
      });

      const providerApis = Array.isArray(apisResponse.data)
        ? apisResponse.data
        : [];

      setApis(providerApis);

      const usageResults = await Promise.all(
        providerApis.map(async (apiItem) => {
          try {
            const response = await api.get(
              `/analytics/usage/${apiItem.id}`,
              {
                headers: authHeaders,
              }
            );

            return {
              apiId: apiItem.id,
              data: response.data,
            };
          } catch (error) {
            console.error(
              `Usage error for API ${apiItem.id}:`,
              error
            );

            return {
              apiId: apiItem.id,
              data: null,
            };
          }
        })
      );

      const usageMap = {};

      usageResults.forEach((item) => {
        usageMap[item.apiId] = item.data;
      });

      setUsageData(usageMap);
    } catch (error) {
      console.error("API Usage error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API usage"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsage();
  }, []);

  const getValue = (data, keys, fallback = 0) => {
    if (!data) return fallback;

    for (const key of keys) {
      if (
        data[key] !== undefined &&
        data[key] !== null
      ) {
        return data[key];
      }
    }

    return fallback;
  };

  const totalRequests = apis.reduce((total, apiItem) => {
    const data = usageData[apiItem.id];

    return (
      total +
      Number(
        getValue(
          data,
          ["total_requests", "total", "requests"],
          0
        )
      )
    );
  }, 0);

  const totalSuccessful = apis.reduce((total, apiItem) => {
    const data = usageData[apiItem.id];

    return (
      total +
      Number(
        getValue(
          data,
          [
            "successful_requests",
            "successful",
            "success_count",
          ],
          0
        )
      )
    );
  }, 0);

  const totalFailed = apis.reduce((total, apiItem) => {
    const data = usageData[apiItem.id];

    return (
      total +
      Number(
        getValue(
          data,
          ["failed_requests", "failed", "error_count"],
          0
        )
      )
    );
  }, 0);

  const averageResponseTime =
    apis.length > 0
      ? (
          apis.reduce((total, apiItem) => {
            const data = usageData[apiItem.id];

            return (
              total +
              Number(
                getValue(
                  data,
                  [
                    "average_response_time",
                    "avg_response_time",
                    "avg_response_time_ms",
                  ],
                  0
                )
              )
            );
          }, 0
        ) / apis.length
        ).toFixed(2)
      : "0.00";

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading API usage...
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
            API Usage
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor request volume, successful requests,
            failed requests and response time.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUsage}
          className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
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
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Requests
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {totalRequests.toLocaleString()}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Across your APIs
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Successful Requests
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {totalSuccessful.toLocaleString()}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Successful API calls
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Failed Requests
          </p>

          <h2 className="mt-3 text-3xl font-bold text-red-600">
            {totalFailed.toLocaleString()}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Failed API calls
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Avg Response Time
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            {averageResponseTime}
            <span className="ml-1 text-sm font-medium">
              ms
            </span>
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Average API response
          </p>
        </div>
      </div>

      {/* API Usage Table */}
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">
          API Usage Details
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Usage statistics for each API managed by your organization.
        </p>
      </div>

      {apis.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
            ▥
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No APIs Found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Create an API to start tracking usage.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    API
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Requests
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
                {apis.map((apiItem) => {
                  const data = usageData[apiItem.id];

                  const requests = Number(
                    getValue(
                      data,
                      [
                        "total_requests",
                        "total",
                        "requests",
                      ],
                      0
                    )
                  );

                  const successful = Number(
                    getValue(
                      data,
                      [
                        "successful_requests",
                        "successful",
                        "success_count",
                      ],
                      0
                    )
                  );

                  const failed = Number(
                    getValue(
                      data,
                      [
                        "failed_requests",
                        "failed",
                        "error_count",
                      ],
                      0
                    )
                  );

                  const errorRate = Number(
                    getValue(
                      data,
                      [
                        "error_rate",
                        "error_rate_percent",
                      ],
                      0
                    )
                  );

                  const responseTime = Number(
                    getValue(
                      data,
                      [
                        "average_response_time",
                        "avg_response_time",
                        "avg_response_time_ms",
                      ],
                      0
                    )
                  );

                  return (
                    <tr
                      key={apiItem.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-5">
                        <div>
                          <p className="font-semibold text-slate-900">
                            {apiItem.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            #{apiItem.id} ·{" "}
                            {apiItem.slug}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span className="font-semibold text-slate-800">
                          {requests.toLocaleString()}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className="font-semibold text-green-600">
                          {successful.toLocaleString()}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className="font-semibold text-red-600">
                          {failed.toLocaleString()}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            errorRate > 10
                              ? "bg-red-100 text-red-700"
                              : errorRate > 0
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {errorRate.toFixed(2)}%
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className="text-sm font-semibold text-slate-700">
                          {responseTime.toFixed(2)} ms
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Usage Information */}
      <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-6">
        <h3 className="text-sm font-bold text-blue-900">
          Usage Monitoring
        </h3>

        <p className="mt-2 text-sm leading-6 text-blue-700">
          API usage is recorded by the gateway whenever developers
          make requests using valid API keys and active subscriptions.
        </p>
      </div>
    </DashboardLayout>
  );
}

export default ApiUsage;