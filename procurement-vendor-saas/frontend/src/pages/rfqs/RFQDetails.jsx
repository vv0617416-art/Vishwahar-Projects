
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  FileText,
  Upload,
  RefreshCw,
  Send,
  XCircle,
  CheckCircle,
} from "lucide-react";
import {
  getRFQById,
  publishRFQ,
  closeRFQ,
  cancelRFQ,
  uploadRFQDocument,
} from "../../api/rfqs";

export default function RFQDetails() {
  const { rfqId } = useParams();
  const [rfq, setRfq] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  async function loadRFQ() {
    try {
      setLoading(true);
      const data = await getRFQById(rfqId);
      setRfq(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load RFQ details."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRFQ();
  }, [rfqId]);

  async function performAction(action, successMessage) {
    try {
      setActionLoading(true);
      await action(rfqId);
      toast.success(successMessage);
      await loadRFQ();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to complete this action."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleUpload(event) {
    event.preventDefault();

    if (!selectedFile) {
      toast.error("Please select a document.");
      return;
    }

    try {
      setActionLoading(true);
      await uploadRFQDocument(rfqId, selectedFile);
      toast.success("Document uploaded successfully.");
      setSelectedFile(null);
      event.target.reset();
      await loadRFQ();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Document upload failed."
      );
    } finally {
      setActionLoading(false);
    }
  }

  const inputClass =
    "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-slate-500">
        <RefreshCw className="mr-2 animate-spin" size={20} />
        Loading RFQ details...
      </div>
    );
  }

  if (!rfq) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-600">RFQ not found or unavailable.</p>
        <Link
          to="/rfqs"
          className="mt-4 inline-block text-sm font-medium text-blue-600"
        >
          Back to RFQs
        </Link>
      </div>
    );
  }

  const status = String(rfq.status || "unknown").toLowerCase();
  const isDraft = status === "draft";
  const isPublished = status === "published";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        to="/rfqs"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to RFQs
      </Link>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-600">
              {rfq.rfq_number || `RFQ #${rfq.id}`}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {rfq.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Created{" "}
              {rfq.created_at
                ? new Date(rfq.created_at).toLocaleString()
                : "—"}
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold capitalize text-slate-700">
            {rfq.status || "Unknown"}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {isDraft && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() =>
                performAction(publishRFQ, "RFQ published successfully.")
              }
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send size={16} />
              Publish RFQ
            </button>
          )}

          {isPublished && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() =>
                performAction(closeRFQ, "RFQ closed successfully.")
              }
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
            >
              <CheckCircle size={16} />
              Close RFQ
            </button>
          )}

          {(isDraft || isPublished) && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => {
                if (window.confirm("Are you sure you want to cancel this RFQ?")) {
                  performAction(cancelRFQ, "RFQ cancelled successfully.");
                }
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <XCircle size={16} />
              Cancel RFQ
            </button>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-800">
          RFQ Information
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-slate-500">Department ID</p>
            <p className="mt-1 font-medium text-slate-800">
              {rfq.department_id ?? "Not assigned"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Created By (User ID)</p>
            <p className="mt-1 font-medium text-slate-800">
              {rfq.created_by ?? "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Submission Deadline</p>
            <p className="mt-1 font-medium text-slate-800">
              {rfq.submission_deadline
                ? new Date(rfq.submission_deadline).toLocaleString()
                : "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Required Delivery Date</p>
            <p className="mt-1 font-medium text-slate-800">
              {rfq.required_delivery_date
                ? new Date(rfq.required_delivery_date).toLocaleString()
                : "Not specified"}
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-sm text-slate-500">Description</p>
            <p className="mt-1 whitespace-pre-wrap text-slate-800">
              {rfq.description || "No description provided."}
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-sm text-slate-500">Terms and Conditions</p>
            <p className="mt-1 whitespace-pre-wrap text-slate-800">
              {rfq.terms_and_conditions || "No terms specified."}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-800">
          Required Items ({rfq.items?.length || 0})
        </h2>

        {rfq.items?.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Quantity</th>
                  <th className="px-4 py-3 font-semibold">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rfq.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {item.item_name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.description || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {item.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">No items found.</p>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <FileText size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-800">
            Upload RFQ Document
          </h2>
        </div>

        <form onSubmit={handleUpload} className="mt-4 space-y-3">
          <input
            type="file"
            onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
            className={inputClass}
          />

          <button
            type="submit"
            disabled={actionLoading || !selectedFile}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Upload size={16} />
            Upload Document
          </button>
        </form>
      </section>
    </div>
  );
}
