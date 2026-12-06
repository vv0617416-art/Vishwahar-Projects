import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ProviderDashboard() {
  const navigate = useNavigate();

  const [apis, setApis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchApis();
  }, []);

  const fetchApis = async () => {
    try {
      const token = localStorage.getItem("access_token");

      const response = await api.get("/apis/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setApis(response.data);
    } catch (error) {
      console.error("Failed to fetch APIs:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load APIs"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="text-slate-500">
            Loading APIs...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>

      {/* Header */}

      <div className="mb-8 flex items-center justify-between">

        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Provider Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your APIs and API marketplace listings.
          </p>
        </div>

        <button
          onClick={() => navigate("/apis/create")}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          + Create API
        </button>

      </div>

      {/* Error */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Statistics */}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {apis.length}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            APIs managed by you
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Published APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {
              apis.filter(
                (item) => item.status === "PUBLISHED"
              ).length
            }
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Currently published
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Draft APIs
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {
              apis.filter(
                (item) => item.status === "DRAFT"
              ).length
            }
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            APIs in draft
          </p>
        </div>

      </div>

      {/* My APIs */}

      <div>

        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            My APIs
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your registered APIs.
          </p>
        </div>

        {apis.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">

            <h3 className="text-lg font-semibold text-slate-800">
              No APIs found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create your first API to get started.
            </p>

            <button
              onClick={() => navigate("/apis/create")}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create API
            </button>

          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

            {apis.map((apiItem) => (

              <div
                key={apiItem.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >

                <div className="flex items-start justify-between">

                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {apiItem.name}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {apiItem.description}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      apiItem.status === "PUBLISHED"
                        ? "bg-green-100 text-green-700"
                        : apiItem.status === "APPROVED"
                        ? "bg-blue-100 text-blue-700"
                        : apiItem.status === "DRAFT"
                        ? "bg-slate-100 text-slate-600"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {apiItem.status}
                  </span>

                </div>

                <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">

                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">
                      Category
                    </span>

                    <span className="text-sm font-medium text-slate-800">
                      {apiItem.category}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">
                      Slug
                    </span>

                    <span className="text-sm font-medium text-slate-800">
                      {apiItem.slug}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">
                      API ID
                    </span>

                    <span className="text-sm font-medium text-slate-800">
                      #{apiItem.id}
                    </span>
                  </div>

                </div>

                <div className="mt-6">

                  <button
                    onClick={() =>
                      navigate(`/apis/${apiItem.id}`)
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    View API
                  </button>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

    </DashboardLayout>
  );
}

export default ProviderDashboard;