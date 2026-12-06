import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Documentation() {
  const navigate = useNavigate();

  const [apis, setApis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  useEffect(() => {
    fetchApis();
  }, []);

  const fetchApis = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/apis/marketplace", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setApis(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error("Documentation API error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API documentation"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading API documentation...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8">
        <p className="text-sm font-semibold text-blue-600">
          Developer Portal
        </p>

        <h1 className="mt-1 text-3xl font-bold text-slate-900">
          API Documentation
        </h1>

        <p className="mt-2 max-w-2xl text-slate-500">
          Select an API to view its versions, endpoints,
          authentication requirements and pricing plans.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* Empty */}
      {!error && apis.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
            ▤
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No APIs Available
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            There are currently no published APIs available
            for documentation.
          </p>

          <button
            type="button"
            onClick={() =>
              navigate("/developer/marketplace")
            }
            className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Browse Marketplace
          </button>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Available API Documentation
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {apis.length} published API
                {apis.length !== 1 ? "s" : ""} available
              </p>
            </div>

            <button
              type="button"
              onClick={fetchApis}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          {/* API Cards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {apis.map((apiItem) => (
              <div
                key={apiItem.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Top */}
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-xl font-bold text-blue-600">
                    ◈
                  </div>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    PUBLISHED
                  </span>
                </div>

                {/* API Name */}
                <div className="mt-5">
                  <h3 className="text-xl font-bold text-slate-900">
                    {apiItem.name}
                  </h3>

                  <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-500">
                    {apiItem.description ||
                      "No description available."}
                  </p>
                </div>

                {/* Information */}
                <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      Category
                    </span>

                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {apiItem.category || "-"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      API ID
                    </span>

                    <span className="text-sm font-semibold text-slate-800">
                      #{apiItem.id}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-slate-500">
                      Slug
                    </span>

                    <span className="max-w-[180px] truncate font-mono text-xs text-slate-700">
                      {apiItem.slug}
                    </span>
                  </div>
                </div>

                {/* Documentation Button */}
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/developer/documentation/view?api=${apiItem.id}`
                      )
                    }
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    View Documentation
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

export default Documentation;