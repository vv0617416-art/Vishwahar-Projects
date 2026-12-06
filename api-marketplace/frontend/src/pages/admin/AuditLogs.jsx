import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function AuditLogs() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    user_id: "",
    action: "",
    entity_type: "",
    entity_id: "",
  });

  const token = localStorage.getItem("access_token");

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (filters.user_id.trim()) {
        params.user_id = Number(filters.user_id);
      }

      if (filters.action.trim()) {
        params.action = filters.action.trim();
      }

      if (filters.entity_type.trim()) {
        params.entity_type = filters.entity_type.trim();
      }

      if (filters.entity_id.trim()) {
        params.entity_id = Number(filters.entity_id);
      }

      const response = await api.get(
        "/admin/audit-logs/",
        {
          ...getConfig(),
          params,
        }
      );

      setAuditLogs(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load audit logs"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleApplyFilters = () => {
    loadAuditLogs();
  };

  const handleClearFilters = () => {
    setFilters({
      user_id: "",
      action: "",
      entity_type: "",
      entity_id: "",
    });

    setTimeout(() => {
      loadAuditLogs();
    }, 0);
  };

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleString();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Audit Logs
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and filter platform audit activity
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Filters
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Filter audit logs by user or action
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* User ID */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                User ID
              </label>

              <input
                type="number"
                name="user_id"
                value={filters.user_id}
                onChange={handleFilterChange}
                placeholder="User ID"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Action */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Action
              </label>

              <input
                type="text"
                name="action"
                value={filters.action}
                onChange={handleFilterChange}
                placeholder="LOGIN, USER_CREATED..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Entity Type */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Entity Type
              </label>

              <input
                type="text"
                name="entity_type"
                value={filters.entity_type}
                onChange={handleFilterChange}
                placeholder="API, USER..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Entity ID */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Entity ID
              </label>

              <input
                type="number"
                name="entity_id"
                value={filters.entity_id}
                onChange={handleFilterChange}
                placeholder="Entity ID"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Filter Buttons */}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={handleApplyFilters}
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Apply Filters
            </button>

            <button
              onClick={handleClearFilters}
              className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Audit Logs
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {auditLogs.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Unique Users
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {
                new Set(
                  auditLogs
                    .map((log) => log.user_id)
                    .filter(
                      (userId) => userId !== null
                    )
                ).size
              }
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Actions
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {
                new Set(
                  auditLogs
                    .map((log) => log.action)
                    .filter(Boolean)
                ).size
              }
            </p>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Activity History
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Recent platform activity
              </p>
            </div>

            <button
              onClick={loadAuditLogs}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              Loading audit logs...
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm text-slate-500">
                No audit logs found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      ID
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      User
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Action
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Entity
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Description
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      IP Address
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {auditLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        #{log.id}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-700">
                        {log.user_id
                          ? `User #${log.user_id}`
                          : "System"}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {log.action || "-"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-700">
                        {log.entity_type ? (
                          <span>
                            {log.entity_type}
                            {log.entity_id
                              ? ` #${log.entity_id}`
                              : ""}
                          </span>
                        ) : (
                          "-"
                        )}
                      </td>

                      <td className="max-w-xs px-6 py-4 text-sm text-slate-600">
                        <div className="truncate">
                          {log.description || "-"}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {log.ip_address || "-"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {formatDate(log.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AuditLogs;