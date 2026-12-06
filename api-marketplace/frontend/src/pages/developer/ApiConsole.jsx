import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ApiConsole() {
  const [apis, setApis] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [apiKeys, setApiKeys] = useState([]);

  const [selectedApi, setSelectedApi] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [method, setMethod] = useState("GET");

  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState("");
  const [responseData, setResponseData] = useState(null);

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [apisResponse, subscriptionsResponse, keysResponse] =
        await Promise.all([
          api.get("/apis/marketplace", {
            headers: authHeaders,
          }),
          api.get("/subscriptions/", {
            headers: authHeaders,
          }),
          api.get("/api-keys/", {
            headers: authHeaders,
          }),
        ]);

      setApis(
        Array.isArray(apisResponse.data) ? apisResponse.data : []
      );

      setSubscriptions(
        Array.isArray(subscriptionsResponse.data)
          ? subscriptionsResponse.data
          : []
      );

      setApiKeys(
        Array.isArray(keysResponse.data) ? keysResponse.data : []
      );
    } catch (error) {
      console.error("API Console error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API console data"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTestApi = async (event) => {
    event.preventDefault();

    setError("");
    setResponseData(null);

    if (!selectedApi) {
      setError("Please select an API.");
      return;
    }

    if (!apiKey.trim()) {
      setError("Please enter your API key.");
      return;
    }

    if (!endpoint.trim()) {
      setError("Please enter an endpoint.");
      return;
    }

    const selectedApiData = apis.find(
      (item) => String(item.id) === String(selectedApi)
    );

    if (!selectedApiData) {
      setError("Selected API was not found.");
      return;
    }

    try {
      setTesting(true);

      let path = endpoint.trim();

      if (path.startsWith("/")) {
        path = path.substring(1);
      }

      const gatewayUrl = `/api-gateway/${selectedApiData.slug}/${path}`;

      const response = await api.request({
        method,
        url: gatewayUrl,
        headers: {
          "X-API-Key": apiKey.trim(),
        },
      });

      setResponseData({
        status: response.status,
        statusText: response.statusText,
        data: response.data,
        headers: response.headers,
      });
    } catch (error) {
      console.error("API request error:", error);

      if (error.response) {
        setResponseData({
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          headers: error.response.headers,
        });

        setError(
          error.response.data?.detail ||
            `API request failed with status ${error.response.status}`
        );
      } else {
        setError(
          error.message || "Failed to execute API request"
        );
      }
    } finally {
      setTesting(false);
    }
  };

  const activeKeys = apiKeys.filter(
    (item) => item.is_active === true
  );

  const activeSubscriptions = subscriptions.filter(
    (item) =>
      String(item.status || "").toUpperCase() === "ACTIVE"
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading API Console...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <p className="text-sm font-semibold text-blue-600">
          Developer Portal
        </p>

        <h1 className="mt-1 text-3xl font-bold text-slate-900">
          API Console
        </h1>

        <p className="mt-2 text-slate-500">
          Test your subscribed APIs using an active API key.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Available APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {apis.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Published APIs
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Subscriptions
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {activeSubscriptions.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Current subscriptions
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active API Keys
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            {activeKeys.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Available keys
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* REQUEST */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              API Request
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select an API and enter your generated API key.
            </p>
          </div>

          <form onSubmit={handleTestApi}>
            {/* API */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                API
              </label>

              <select
                value={selectedApi}
                onChange={(event) =>
                  setSelectedApi(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  Select an API
                </option>

                {apis.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.slug})
                  </option>
                ))}
              </select>

              {apis.length === 0 && (
                <p className="mt-2 text-xs text-yellow-600">
                  No published APIs are available.
                </p>
              )}
            </div>

            {/* API KEY */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                API Key
              </label>

              <input
                type="password"
                value={apiKey}
                onChange={(event) =>
                  setApiKey(event.target.value)
                }
                placeholder="Enter your generated API key"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 font-mono text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-slate-400">
                Use the full API key generated from the API Keys section.
              </p>

              {activeKeys.length > 0 && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    Active key prefixes
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeKeys.map((item) => (
                      <span
                        key={item.id}
                        className="rounded-md bg-white px-2 py-1 font-mono text-xs text-slate-600 ring-1 ring-slate-200"
                      >
                        {item.key_prefix}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* METHOD */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Method
              </label>

              <select
                value={method}
                onChange={(event) =>
                  setMethod(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>

            {/* ENDPOINT */}
            <div className="mb-6">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Endpoint
              </label>

              <input
                type="text"
                value={endpoint}
                onChange={(event) =>
                  setEndpoint(event.target.value)
                }
                placeholder="/get"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 font-mono text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-slate-400">
                Example: /get
              </p>
            </div>

            <button
              type="submit"
              disabled={testing}
              className="w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {testing
                ? "Sending Request..."
                : "Send Request"}
            </button>
          </form>
        </div>

        {/* RESPONSE */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Response
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                API gateway response will appear here.
              </p>
            </div>

            {responseData && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  responseData.status >= 200 &&
                  responseData.status < 300
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {responseData.status}
              </span>
            )}
          </div>

          {!responseData ? (
            <div className="flex min-h-[400px] items-center justify-center rounded-xl bg-slate-50">
              <div className="text-center">
                <div className="text-4xl">⌘</div>

                <p className="mt-4 text-sm font-medium text-slate-500">
                  No response yet
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Send an API request to see the response.
                </p>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-4 rounded-lg bg-slate-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </p>

                <p className="mt-1 text-sm font-bold text-slate-800">
                  {responseData.status}{" "}
                  {responseData.statusText}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Response Body
                </p>

                <pre className="max-h-[400px] overflow-auto rounded-xl bg-slate-950 p-5 text-xs leading-6 text-slate-200">
                  {JSON.stringify(
                    responseData.data,
                    null,
                    2
                  )}
                </pre>
              </div>

              {responseData.headers && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Response Headers
                  </p>

                  <pre className="max-h-[220px] overflow-auto rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">
                    {JSON.stringify(
                      responseData.headers,
                      null,
                      2
                    )}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ApiConsole;