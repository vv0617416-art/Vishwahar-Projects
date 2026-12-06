
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Plus,
  RefreshCw,
  Eye,
  Send,
  XCircle,
  CheckCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  getRFQs,
  publishRFQ,
  closeRFQ,
  cancelRFQ,
} from "../../api/rfqs";
import { useAuth } from "../../context/AuthContext";

export default function RFQList() {
  const { user } = useAuth();
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");

  const canManage = ["admin", "procurement_manager"].includes(user?.role);

  async function loadRFQs() {
    setLoading(true);
    setError("");

    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const data = await getRFQs(params);
      setRfqs(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load RFQs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRFQs();
  }, [statusFilter]);

  async function runAction(rfq, action, successMessage) {
    if (busyId !== null) return;

    setBusyId(rfq.id);

    try {
      await action(rfq.id);
      toast.success(successMessage);
      await loadRFQs();
    } catch (err) {
      toast.error(err.response?.data?.detail || "RFQ action failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Request for Quotations
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create and manage procurement requests and bidding deadlines.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadRFQs}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {canManage && (
            <Link
              to="/rfqs/new"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus size={17} />
              Create RFQ
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="rfq-status" className="text-sm font-medium text-slate-700">
          Filter by status
        </label>

        <select
          id="rfq-status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="CLOSED">Closed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading RFQs...</p>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={loadRFQs}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
            >
              Try again
            </button>
          </div>
        ) : rfqs.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="mx-auto text-slate-400" size={36} />
            <p className="mt-3 font-medium text-slate-700">No RFQs found</p>
            <p className="mt-1 text-sm text-slate-500">
              RFQs available to your account will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-medium">RFQ</th>
                  <th className="px-5 py-4 font-medium">Department</th>
                  <th className="px-5 py-4 font-medium">Deadline</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {rfqs.map((rfq) => (
                  <tr key={rfq.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {rfq.title || rfq.name || `RFQ #${rfq.id}`}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        ID: {rfq.id}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {rfq.department?.name || rfq.department_name || rfq.department_id || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {rfq.deadline
                        ? new Date(rfq.deadline).toLocaleString()
                        : rfq.submission_deadline
                          ? new Date(rfq.submission_deadline).toLocaleString()
                          : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {rfq.status || "Unknown"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/rfqs/${rfq.id}`}
                          title="View RFQ"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </Link>

                        {canManage && rfq.status === "DRAFT" && (
                          <button
                            type="button"
                            title="Publish RFQ"
                            disabled={busyId === rfq.id}
                            onClick={() =>
                              runAction(rfq, publishRFQ, "RFQ published.")
                            }
                            className="rounded-lg p-2 text-green-600 hover:bg-green-50 disabled:opacity-50"
                          >
                            <Send size={17} />
                          </button>
                        )}

                        {canManage && rfq.status === "PUBLISHED" && (
                          <button
                            type="button"
                            title="Close RFQ"
                            disabled={busyId === rfq.id}
                            onClick={() =>
                              runAction(rfq, closeRFQ, "RFQ closed.")
                            }
                            className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
                          >
                            <CheckCircle size={17} />
                          </button>
                        )}

                        {canManage &&
                          ["DRAFT", "PUBLISHED"].includes(rfq.status) && (
                            <button
                              type="button"
                              title="Cancel RFQ"
                              disabled={busyId === rfq.id}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Cancel RFQ #${rfq.id}?`
                                  )
                                ) {
                                  runAction(rfq, cancelRFQ, "RFQ cancelled.");
                                }
                              }}
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <XCircle size={17} />
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
