import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  ClipboardList,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "../../api/axios";

const PAGE_SIZE = 10;

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    entity_type: "",
    entity_id: "",
    action: "",
    user_id: "",
    start_date: "",
    end_date: "",
  });

  async function loadLogs(currentPage = page, currentFilters = filters) {
    try {
      setLoading(true);

      const params = { skip: (currentPage - 1) * PAGE_SIZE, limit: PAGE_SIZE };

      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value !== "") params[key] = value;
      });

      const response = await api.get("/audit-logs/", { params });
      const data = response.data;

      const results = Array.isArray(data)
        ? data
        : data.items || data.logs || [];

      setLogs(results);

      if (data.total != null) {
        setTotalPages(Math.max(1, Math.ceil(data.total / PAGE_SIZE)));
      } else {
        setTotalPages(results.length === PAGE_SIZE ? currentPage + 1 : currentPage);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load audit logs."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs(1, filters);
  }, []);

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  }

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    loadLogs(1, filters);
  }

  function clearFilters() {
    const emptyFilters = {
      entity_type: "",
      entity_id: "",
      action: "",
      user_id: "",
      start_date: "",
      end_date: "",
    };

    setFilters(emptyFilters);
    setPage(1);
    loadLogs(1, emptyFilters);
  }

  function changePage(nextPage) {
    if (nextPage < 1 || nextPage > totalPages) return;
    setPage(nextPage);
    loadLogs(nextPage, filters);
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review recorded system activities and changes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadLogs(page, filters)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <form
        onSubmit={handleSearch}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
          <Search size={18} />
          Filter Audit Logs
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Entity Type
            </label>
            <input
              name="entity_type"
              value={filters.entity_type}
              onChange={handleFilterChange}
              placeholder="e.g. RFQ"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Entity ID
            </label>
            <input
              type="number"
              min="1"
              name="entity_id"
              value={filters.entity_id}
              onChange={handleFilterChange}
              placeholder="Entity ID"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Action
            </label>
            <input
              name="action"
              value={filters.action}
              onChange={handleFilterChange}
              placeholder="e.g. create, update"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              User ID
            </label>
            <input
              type="number"
              min="1"
              name="user_id"
              value={filters.user_id}
              onChange={handleFilterChange}
              placeholder="User ID"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Start Date
            </label>
            <input
              type="date"
              name="start_date"
              value={filters.start_date}
              onChange={handleFilterChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              End Date
            </label>
            <input
              type="date"
              name="end_date"
              value={filters.end_date}
              onChange={handleFilterChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Search size={16} />
            Apply Filters
          </button>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear Filters
          </button>
        </div>
      </form>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 p-5">
          <ClipboardList size={20} className="text-blue-600" />
          <h2 className="font-semibold text-slate-800">
            Activity History
          </h2>
        </div>

        {loading ? (
          <div className="flex justify-center p-10 text-slate-500">
            <RefreshCw size={20} className="mr-2 animate-spin" />
            Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center">
            <ClipboardList
              size={34}
              className="mx-auto text-slate-400"
            />
            <p className="mt-3 font-semibold text-slate-700">
              No audit logs found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try changing or clearing your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left text-slate-600">
                    <th className="px-4 py-3 font-semibold">ID</th>
                    <th className="px-4 py-3 font-semibold">User ID</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                    <th className="px-4 py-3 font-semibold">Entity Type</th>
                    <th className="px-4 py-3 font-semibold">Entity ID</th>
                    <th className="px-4 py-3 font-semibold">Details</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {log.id}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {log.user_id ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                          {log.action || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {log.entity_type || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {log.entity_id ?? "—"}
                      </td>
                      <td className="max-w-xs whitespace-pre-wrap break-words px-4 py-3 text-slate-600">
                        {typeof log.details === "string"
                          ? log.details
                          : log.details
                            ? JSON.stringify(log.details)
                            : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatDate(log.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
              <p className="text-sm text-slate-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => changePage(page - 1)}
                  disabled={page <= 1 || loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => changePage(page + 1)}
                  disabled={page >= totalPages || loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}