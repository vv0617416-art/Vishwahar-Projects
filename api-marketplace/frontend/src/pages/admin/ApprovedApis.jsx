import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ApprovedApis() {
  const [apis, setApis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const fetchApprovedApis = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/apis/approved",
        {
          headers: authHeaders,
        }
      );

      setApis(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error(
        "Approved APIs error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load approved APIs"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovedApis();
  }, []);

  const publishedCount = apis.filter(
    (item) => item.status === "PUBLISHED"
  ).length;

  const approvedCount = apis.filter(
    (item) => item.status === "APPROVED"
  ).length;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading approved APIs...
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
            Approved APIs
          </h1>

          <p className="mt-2 text-slate-500">
            View APIs that have been approved by the platform administrator.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchApprovedApis}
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

      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Approved APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {apis.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            APIs approved by admin
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Approved
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-600">
            {approvedCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Approved APIs
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Published
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {publishedCount}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            APIs available on platform
          </p>
        </div>
      </div>

      {/* ================= API LIST ================= */}

      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">
          Approved API List
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          APIs approved for further publication and marketplace access.
        </p>
      </div>

      {apis.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
            ✓
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No Approved APIs
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            There are currently no approved APIs available.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {apis.map((apiItem) => (
            <div
              key={apiItem.id}
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* Card Header */}

              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-xl font-bold text-green-600">
                  ✓
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    apiItem.status === "PUBLISHED"
                      ? "bg-green-100 text-green-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {apiItem.status || "APPROVED"}
                </span>
              </div>

              {/* API Information */}

              <div className="mt-5">
                <h3 className="text-xl font-bold text-slate-900">
                  {apiItem.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {apiItem.description ||
                    "No description available."}
                </p>
              </div>

              {/* Details */}

              <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    API ID
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    #{apiItem.id}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Category
                  </span>

                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {apiItem.category || "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-slate-500">
                    Slug
                  </span>

                  <span className="max-w-[220px] truncate rounded-md bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700">
                    {apiItem.slug || "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Status
                  </span>

                  <span className="text-sm font-semibold text-green-600">
                    {apiItem.status || "-"}
                  </span>
                </div>
              </div>

              {/* Approval Information */}

              <div className="mt-6 rounded-xl border border-green-100 bg-green-50 p-4">
                <p className="text-sm font-semibold text-green-900">
                  API Approved
                </p>

                <p className="mt-1 text-xs leading-5 text-green-700">
                  This API has passed the administrator approval stage.
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= INFORMATION ================= */}

      <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-6">
        <h3 className="text-sm font-bold text-blue-900">
          Approval Status
        </h3>

        <p className="mt-2 text-sm leading-6 text-blue-700">
          Approved APIs are shown here after completing the platform
          administrator review process.
        </p>
      </div>
    </DashboardLayout>
  );
}

export default ApprovedApis;