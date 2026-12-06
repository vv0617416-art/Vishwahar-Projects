import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ProviderAnalytics() {
  const [apis, setApis] = useState([]);
  const [usageData, setUsageData] = useState({});
  const [dailyData, setDailyData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const getValue = (data, keys, fallback = 0) => {
    if (!data) {
      return fallback;
    }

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

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const apisResponse = await api.get("/apis/", {
        headers: authHeaders,
      });

      const providerApis = Array.isArray(
        apisResponse.data
      )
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
              `Usage analytics error for API ${apiItem.id}:`,
              error
            );

            return {
              apiId: apiItem.id,
              data: null,
            };
          }
        })
      );

      const dailyResults = await Promise.all(
        providerApis.map(async (apiItem) => {
          try {
            const response = await api.get(
              `/analytics/daily/${apiItem.id}`,
              {
                headers: authHeaders,
                params: {
                  days: 30,
                },
              }
            );

            return {
              apiId: apiItem.id,
              data: response.data,
            };
          } catch (error) {
            console.error(
              `Daily analytics error for API ${apiItem.id}:`,
              error
            );

            return {
              apiId: apiItem.id,
              data: [],
            };
          }
        })
      );

      const usageMap = {};
      const dailyMap = {};

      usageResults.forEach((item) => {
        usageMap[item.apiId] = item.data;
      });

      dailyResults.forEach((item) => {
        dailyMap[item.apiId] = Array.isArray(item.data)
          ? item.data
          : [];
      });

      setUsageData(usageMap);
      setDailyData(dailyMap);
    } catch (error) {
      console.error(
        "Provider analytics error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load provider analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  /* ================= TOTALS ================= */

  const totalRequests = useMemo(() => {
    return apis.reduce((total, apiItem) => {
      const data = usageData[apiItem.id];

      return (
        total +
        Number(
          getValue(
            data,
            [
              "total_requests",
              "total",
              "requests",
            ],
            0
          )
        )
      );
    }, 0);
  }, [apis, usageData]);

  const totalSuccessful = useMemo(() => {
    return apis.reduce((total, apiItem) => {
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
  }, [apis, usageData]);

  const totalFailed = useMemo(() => {
    return apis.reduce((total, apiItem) => {
      const data = usageData[apiItem.id];

      return (
        total +
        Number(
          getValue(
            data,
            [
              "failed_requests",
              "failed",
              "error_count",
            ],
            0
          )
        )
      );
    }, 0);
  }, [apis, usageData]);

  const averageResponseTime = useMemo(() => {
    if (apis.length === 0) {
      return 0;
    }

    const totalResponseTime = apis.reduce(
      (total, apiItem) => {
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
      },
      0
    );

    return totalResponseTime / apis.length;
  }, [apis, usageData]);

  const errorRate =
    totalRequests > 0
      ? (totalFailed / totalRequests) * 100
      : 0;

  /* ================= DAILY TOTALS ================= */

  const dailyTotals = useMemo(() => {
    const result = {};

    Object.values(dailyData).forEach((apiDailyData) => {
      if (!Array.isArray(apiDailyData)) {
        return;
      }

      apiDailyData.forEach((item) => {
        const date =
          item.date ||
          item.day ||
          item.request_date;

        const requests = Number(
          getValue(
            item,
            [
              "total_requests",
              "total",
              "requests",
            ],
            0
          )
        );

        if (!date) {
          return;
        }

        if (!result[date]) {
          result[date] = 0;
        }

        result[date] += requests;
      });
    });

    return Object.entries(result)
      .sort((a, b) =>
        String(a[0]).localeCompare(String(b[0]))
      )
      .slice(-30);
  }, [dailyData]);

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading provider analytics...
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
            Analytics
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor API requests, performance and error rates.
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

      {/* ================= SUMMARY CARDS ================= */}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {/* Published APIs */}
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

        {/* Requests */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Requests
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            {totalRequests.toLocaleString()}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            API requests
          </p>
        </div>

        {/* Successful */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Successful
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {totalSuccessful.toLocaleString()}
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
            {totalFailed.toLocaleString()}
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
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Performance
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Average response time across your APIs.
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 px-5 py-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Average Response Time
            </p>

            <p className="mt-1 text-2xl font-bold text-blue-700">
              {averageResponseTime.toFixed(2)} ms
            </p>
          </div>
        </div>
      </div>

      {/* ================= API ANALYTICS ================= */}

      <div className="mb-8">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            API Analytics
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Request and performance statistics for each API.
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
              Create an API to start viewing analytics.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="border-b border-slate-200 bg-slate-50">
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
                  {apis.map((apiItem) => {
                    const data =
                      usageData[apiItem.id];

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

                    const apiErrorRate = Number(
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
                              apiErrorRate > 10
                                ? "bg-red-100 text-red-700"
                                : apiErrorRate > 0
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {apiErrorRate.toFixed(2)}%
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
      </div>

      {/* ================= DAILY REQUESTS ================= */}

      <div className="mb-8">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            Daily Requests
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Request activity for the last 30 days.
          </p>
        </div>

        {dailyTotals.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-sm text-slate-500">
              No daily request data available.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="space-y-4">
              {dailyTotals.map(
                ([date, requests]) => (
                  <div
                    key={date}
                    className="flex items-center gap-4"
                  >
                    <div className="w-28 shrink-0">
                      <p className="text-sm font-medium text-slate-600">
                        {new Date(
                          date
                        ).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex-1">
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{
                            width: `${Math.min(
                              (requests /
                                Math.max(
                                  ...dailyTotals.map(
                                    (item) =>
                                      Number(
                                        item[1]
                                      )
                                  ),
                                  1
                                )) *
                                100,
                              100
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="w-24 text-right">
                      <span className="text-sm font-semibold text-slate-800">
                        {Number(
                          requests
                        ).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>

      {/* ================= INFO ================= */}

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
        <h3 className="text-sm font-bold text-blue-900">
          Analytics Overview
        </h3>

        <p className="mt-2 text-sm leading-6 text-blue-700">
          Analytics are generated from API gateway request
          logs. Request volume, successful requests, failed
          requests and response time are tracked for your APIs.
        </p>
      </div>
    </DashboardLayout>
  );
}

export default ProviderAnalytics;