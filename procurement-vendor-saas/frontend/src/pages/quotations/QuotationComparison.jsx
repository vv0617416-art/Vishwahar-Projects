import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  RefreshCw,
  GitCompareArrows,
  FileText,
  ClipboardCheck,
  Save,
} from "lucide-react";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const initialEvaluation = {
  price_score: "90",
  delivery_score: "90",
  compliance_score: "90",
  comments: "",
  decision: "RECOMMENDED",
};

export default function QuotationComparison() {
  const { rfqId: routeRfqId } = useParams();
  const { user } = useAuth();

  const [rfqId, setRfqId] = useState(routeRfqId || "4");
  const [quotations, setQuotations] = useState([]);
  const [rfqInfo, setRfqInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [evaluatingId, setEvaluatingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [evaluation, setEvaluation] = useState(initialEvaluation);

  const isManager =
    String(user?.role || "").toLowerCase() === "procurement_manager";

  async function fetchComparison(id) {
    if (!id || Number(id) <= 0) {
      toast.error("Enter a valid RFQ ID.");
      return;
    }

    try {
      setLoading(true);
      setSearched(false);

      const response = await api.get(
        `/rfqs/${id}/quotations/comparison`
      );

      setRfqInfo(response.data);
      setQuotations(
        Array.isArray(response.data.quotations)
          ? response.data.quotations
          : []
      );
      setSearched(true);

      if (!response.data.quotations?.length) {
        toast.info("No quotations found for this RFQ.");
      }
    } catch (error) {
      console.error(
        "Comparison error:",
        error.response?.data || error
      );

      setRfqInfo(null);
      setQuotations([]);
      setSearched(true);

      toast.error(
        error.response?.data?.detail ||
          "Unable to load quotation comparison."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (routeRfqId) {
      setRfqId(routeRfqId);
      fetchComparison(routeRfqId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeRfqId]);

  function handleCompare(event) {
    event.preventDefault();
    fetchComparison(rfqId);
  }

  function handleEvaluationChange(event) {
    const { name, value } = event.target;

    setEvaluation((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function openEvaluation(quotation) {
    setEvaluatingId(quotation.quotation_id);

    setEvaluation({
      ...initialEvaluation,
      comments: quotation.comments || "",
      decision:
        quotation.decision &&
        ["SHORTLISTED", "REJECTED", "RECOMMENDED"].includes(
          quotation.decision
        )
          ? quotation.decision
          : "RECOMMENDED",
    });
  }

  async function submitEvaluation(event) {
    event.preventDefault();

    if (!evaluatingId) {
      toast.error("Select a quotation to evaluate.");
      return;
    }

    const scoreFields = [
      ["Price", evaluation.price_score],
      ["Delivery", evaluation.delivery_score],
      ["Compliance", evaluation.compliance_score],
    ];

    for (const [label, value] of scoreFields) {
      const score = Number(value);

      if (
        value === "" ||
        !Number.isFinite(score) ||
        score < 0 ||
        score > 100
      ) {
        toast.error(`${label} score must be between 0 and 100.`);
        return;
      }
    }

    const payload = {
      price_score: Number(evaluation.price_score),
      delivery_score: Number(evaluation.delivery_score),
      compliance_score: Number(evaluation.compliance_score),
      comments: evaluation.comments.trim() || null,
      decision: evaluation.decision,
    };

    try {
      setSaving(true);

      await api.patch(
        `/quotations/${evaluatingId}/evaluate`,
        payload
      );

      toast.success("Quotation evaluated successfully.");

      setEvaluatingId(null);
      setEvaluation(initialEvaluation);

      await fetchComparison(rfqId);
    } catch (error) {
      console.error(
        "Evaluation error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.detail ||
          "Failed to evaluate quotation."
      );
    } finally {
      setSaving(false);
    }
  }

  function formatAmount(value) {
    if (
      value === null ||
      value === undefined ||
      !Number.isFinite(Number(value))
    ) {
      return "—";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value));
  }

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function statusClass(status) {
    const value = String(status || "").toUpperCase();

    if (
      ["ACCEPTED", "APPROVED", "RECOMMENDED", "SHORTLISTED"].includes(
        value
      )
    ) {
      return "bg-green-100 text-green-700";
    }

    if (["REJECTED", "CANCELLED"].includes(value)) {
      return "bg-red-100 text-red-700";
    }

    return "bg-amber-100 text-amber-700";
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "block text-sm font-medium text-slate-700";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Link
        to="/quotations"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to Quotations
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Quotation Comparison
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Compare vendor prices, delivery times, and evaluate quotations.
        </p>
      </div>

      <form
        onSubmit={handleCompare}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className={labelClass}>RFQ ID</label>

          <input
            type="number"
            min="1"
            value={rfqId}
            onChange={(event) => setRfqId(event.target.value)}
            required
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? (
            <RefreshCw size={17} className="animate-spin" />
          ) : (
            <GitCompareArrows size={17} />
          )}
          {loading ? "Comparing..." : "Compare"}
        </button>
      </form>

      {loading && (
        <div className="flex justify-center py-10 text-slate-500">
          <RefreshCw size={20} className="mr-2 animate-spin" />
          Loading comparison...
        </div>
      )}

      {!loading && searched && rfqInfo && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">RFQ Number</p>
              <p className="mt-2 font-semibold text-slate-900">
                {rfqInfo.rfq_number || `RFQ #${rfqId}`}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Quotations</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {rfqInfo.quotation_count ?? quotations.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Lowest Quotation</p>
              <p className="mt-2 text-xl font-bold text-green-700">
                {quotations.length
                  ? formatAmount(
                      Math.min(
                        ...quotations.map((q) =>
                          Number(q.grand_total ?? Infinity)
                        )
                      )
                    )
                  : "—"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">RFQ ID</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {rfqInfo.rfq_id ?? rfqId}
              </p>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
              <h2 className="font-semibold text-slate-800">
                Comparison Results
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {quotations.length} quotation(s) found.
              </p>
            </div>

            {quotations.length === 0 ? (
              <div className="p-10 text-center">
                <FileText
                  size={32}
                  className="mx-auto text-slate-400"
                />
                <p className="mt-3 font-semibold text-slate-700">
                  No quotations found
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-slate-600">
                      <th className="px-4 py-3">Quotation ID</th>
                      <th className="px-4 py-3">Vendor ID</th>
                      <th className="px-4 py-3">Subtotal</th>
                      <th className="px-4 py-3">Tax</th>
                      <th className="px-4 py-3">Grand Total</th>
                      <th className="px-4 py-3">Delivery</th>
                      <th className="px-4 py-3">Valid Until</th>
                      <th className="px-4 py-3">Score</th>
                      <th className="px-4 py-3">Decision</th>
                      <th className="px-4 py-3">Status</th>
                      {isManager && (
                        <th className="px-4 py-3">Action</th>
                      )}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {quotations.map((quotation) => (
                      <tr
                        key={quotation.quotation_id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-4 py-4 font-medium">
                          #{quotation.quotation_id}
                        </td>

                        <td className="px-4 py-4">
                          {quotation.vendor_id ?? "—"}
                        </td>

                        <td className="px-4 py-4">
                          {formatAmount(quotation.subtotal)}
                        </td>

                        <td className="px-4 py-4">
                          {formatAmount(quotation.total_tax)}
                        </td>

                        <td className="px-4 py-4 font-bold">
                          {formatAmount(quotation.grand_total)}
                        </td>

                        <td className="px-4 py-4">
                          {quotation.delivery_days != null
                            ? `${quotation.delivery_days} days`
                            : "—"}
                        </td>

                        <td className="px-4 py-4">
                          {formatDate(quotation.valid_until)}
                        </td>

                        <td className="px-4 py-4 font-semibold">
                          {quotation.total_score != null
                            ? Number(quotation.total_score).toFixed(2)
                            : "—"}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(
                              quotation.decision
                            )}`}
                          >
                            {quotation.decision || "PENDING"}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(
                              quotation.status
                            )}`}
                          >
                            {quotation.status || "SUBMITTED"}
                          </span>
                        </td>

                        {isManager && (
                          <td className="px-4 py-4">
                            <button
                              type="button"
                              onClick={() => openEvaluation(quotation)}
                              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                              <ClipboardCheck size={15} />
                              Evaluate
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {isManager && evaluatingId !== null && (
            <section className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-2">
                <ClipboardCheck className="text-blue-600" size={22} />

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Evaluate Quotation #{evaluatingId}
                  </h2>

                  <p className="text-sm text-slate-500">
                    Enter scores and choose the evaluation decision.
                  </p>
                </div>
              </div>

              <form onSubmit={submitEvaluation} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>
                      Price Score (0–100)
                    </label>

                    <input
                      type="number"
                      name="price_score"
                      min="0"
                      max="100"
                      step="0.01"
                      required
                      value={evaluation.price_score}
                      onChange={handleEvaluationChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Delivery Score (0–100)
                    </label>

                    <input
                      type="number"
                      name="delivery_score"
                      min="0"
                      max="100"
                      step="0.01"
                      required
                      value={evaluation.delivery_score}
                      onChange={handleEvaluationChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Compliance Score (0–100)
                    </label>

                    <input
                      type="number"
                      name="compliance_score"
                      min="0"
                      max="100"
                      step="0.01"
                      required
                      value={evaluation.compliance_score}
                      onChange={handleEvaluationChange}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Decision</label>

                  <select
                    name="decision"
                    value={evaluation.decision}
                    onChange={handleEvaluationChange}
                    className={inputClass}
                    required
                  >
                    <option value="SHORTLISTED">Shortlisted</option>
                    <option value="RECOMMENDED">Recommended</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Evaluation Comments
                  </label>

                  <textarea
                    name="comments"
                    value={evaluation.comments}
                    onChange={handleEvaluationChange}
                    rows={4}
                    placeholder="Enter the reason for your decision..."
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setEvaluatingId(null)}
                    className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {saving ? (
                      <RefreshCw
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <Save size={16} />
                    )}

                    {saving ? "Saving..." : "Save Evaluation"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {!isManager && (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              Only Procurement Managers can evaluate quotations.
            </p>
          )}
        </>
      )}

      {!loading && searched && !rfqInfo && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-semibold text-slate-700">
            No comparison results
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Check the RFQ ID and try again.
          </p>
        </div>
      )}
    </div>
  );
}