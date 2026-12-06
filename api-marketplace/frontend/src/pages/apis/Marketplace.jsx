import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Marketplace() {
  const navigate = useNavigate();

  const [apis, setApis] = useState([]);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMarketplace = async (selectedCategory = "") => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      const response = await api.get("/apis/marketplace", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: selectedCategory
          ? { category: selectedCategory }
          : {},
      });

      setApis(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Marketplace error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load marketplace APIs"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketplace();
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = apis
      .map((item) => item.category)
      .filter(Boolean);

    return [...new Set(uniqueCategories)];
  }, [apis]);

  const handleCategoryChange = (event) => {
    const selectedCategory = event.target.value;

    setCategory(selectedCategory);
    fetchMarketplace(selectedCategory);
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Developer Portal
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            API Marketplace
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Discover published APIs and find the APIs you
            need for your applications.
          </p>
        </div>

        <div className="w-full md:w-64">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Filter by Category
          </label>

          <select
            value={category}
            onChange={handleCategoryChange}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading marketplace...
            </p>
          </div>
        </div>
      ) : apis.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
            ◈
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            No APIs Found
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            There are no published APIs available for the
            selected category.
          </p>

          {category && (
            <button
              onClick={() => {
                setCategory("");
                fetchMarketplace();
              }}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              View All APIs
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Available APIs
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {apis.length} published API
                {apis.length !== 1 ? "s" : ""} available
              </p>
            </div>

            <button
              onClick={() => fetchMarketplace(category)}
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
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Top */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-xl font-bold text-blue-600">
                    ◈
                  </div>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    PUBLISHED
                  </span>
                </div>

                {/* API Info */}
                <div className="mt-5">
                  <h3 className="text-xl font-bold text-slate-900">
                    {apiItem.name}
                  </h3>

                  <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-500">
                    {apiItem.description ||
                      "No description available."}
                  </p>
                </div>

                {/* Metadata */}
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

                {/* Action */}
                <div className="mt-6">
                  <button
                    onClick={() =>
                      navigate(
                        `/developer/documentation?api=${apiItem.id}`
                      )
                    }
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    View API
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

export default Marketplace;