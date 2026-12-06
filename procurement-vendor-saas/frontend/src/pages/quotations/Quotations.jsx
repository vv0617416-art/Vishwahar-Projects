
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { RefreshCw, FileText, Send } from "lucide-react";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function Quotations() {
  const { user } = useAuth();
  const isManager = user?.role === "procurement_manager";

  const [rfqs, setRfqs] = useState([]);
  const [selectedRfq, setSelectedRfq] = useState("");
  const [rfqDetails, setRfqDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    delivery_days: "7",
    valid_until: "",
    document_url: "",
    comments: "",
  });

  const [items, setItems] = useState([]);

  async function loadRFQs() {
    try {
      setLoading(true);

      const response = await api.get("/rfqs");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.items || [];

      setRfqs(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load RFQs."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadRFQDetails(rfqId) {
    if (!rfqId) {
      setRfqDetails(null);
      setItems([]);
      return;
    }

    try {
      const response = await api.get(`/rfqs/${rfqId}`);
      const data = response.data;

      setRfqDetails(data);

      setItems(
        (data.items || []).map((item) => ({
          rfq_item_id: item.id,
          item_name: item.item_name,
          quantity: item.quantity,
          unit: item.unit,
          unit_price: "",
          tax_rate: "0",
        }))
      );
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load RFQ items."
      );
    }
  }

  useEffect(() => {
    loadRFQs();
  }, []);

  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleItemChange(index, event) {
    const { name, value } = event.target;

    setItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [name]: value }
          : item
      )
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isManager) {
      toast.error("Managers cannot submit quotations.");
      return;
    }

    if (!selectedRfq) {
      toast.error("Please select an RFQ.");
      return;
    }

    if (!form.valid_until) {
      toast.error("Please select the quotation validity date.");
      return;
    }

    if (!items.length) {
      toast.error("The selected RFQ has no items.");
      return;
    }

    const invalidItem = items.some(
      (item) =>
        item.unit_price === "" ||
        !Number.isFinite(Number(item.unit_price)) ||
        Number(item.unit_price) < 0 ||
        !Number.isFinite(Number(item.tax_rate)) ||
        Number(item.tax_rate) < 0 ||
        Number(item.tax_rate) > 100
    );

    if (invalidItem) {
      toast.error(
        "Enter valid unit prices and tax rates for all items."
      );
      return;
    }

    const payload = {
      delivery_days: Number(form.delivery_days),
      valid_until: new Date(form.valid_until).toISOString(),
      document_url: form.document_url.trim() || null,
      comments: form.comments.trim() || null,
      items: items.map((item) => ({
        rfq_item_id: Number(item.rfq_item_id),
        unit_price: Number(item.unit_price).toFixed(2),
        tax_rate: Number(item.tax_rate).toFixed(2),
      })),
    };

    if (
      !Number.isInteger(payload.delivery_days) ||
      payload.delivery_days <= 0
    ) {
      toast.error("Delivery days must be a positive whole number.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post(
        `/rfqs/${selectedRfq}/quotations`,
        payload
      );

      toast.success("Quotation submitted successfully.");

      setSelectedRfq("");
      setRfqDetails(null);
      setItems([]);

      setForm({
        delivery_days: "7",
        valid_until: "",
        document_url: "",
        comments: "",
      });
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to submit quotation."
      );

      console.error(
        "Quotation submission error:",
        error.response?.data || error
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "block text-sm font-medium text-slate-700";

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-slate-500">
        <RefreshCw className="mr-2 animate-spin" size={20} />
        Loading RFQs...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Quotations
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {isManager
            ? "View RFQs and compare submitted quotations."
            : "Submit your quotation against an available Request for Quotation."}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/rfqs"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          View RFQs
        </Link>

        {isManager && (
          <Link
            to="/quotations/compare/4"
            className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
          >
            <FileText size={16} />
            Compare Quotations
          </Link>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <FileText className="text-blue-600" size={20} />

            <h2 className="text-lg font-semibold text-slate-800">
              Select RFQ
            </h2>
          </div>

          <label className={labelClass}>
            Request for Quotation{" "}
            <span className="text-red-500">*</span>
          </label>

          <select
            value={selectedRfq}
            onChange={(event) => {
              const id = event.target.value;
              setSelectedRfq(id);
              loadRFQDetails(id);
            }}
            required
            className={inputClass}
          >
            <option value="">Select an RFQ</option>

            {rfqs
              .filter(
                (rfq) =>
                  String(rfq.status).toLowerCase() === "published"
              )
              .map((rfq) => (
                <option key={rfq.id} value={rfq.id}>
                  {rfq.rfq_number || `RFQ #${rfq.id}`} — {rfq.title}
                </option>
              ))}
          </select>

          {rfqs.filter(
            (rfq) => String(rfq.status).toLowerCase() === "published"
          ).length === 0 && (
            <p className="mt-2 text-sm text-amber-600">
              No published RFQs are currently available.
            </p>
          )}

          {rfqDetails && (
            <div className="mt-4 rounded-lg bg-slate-50 p-4">
              <p className="font-semibold text-slate-800">
                {rfqDetails.title}
              </p>

              <p className="mt-1 text-sm text-slate-600">
                {rfqDetails.description || "No description available."}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Submission deadline:{" "}
                {rfqDetails.submission_deadline
                  ? new Date(
                      rfqDetails.submission_deadline
                    ).toLocaleString()
                  : "—"}
              </p>
            </div>
          )}
        </section>

        {rfqDetails && !isManager && (
          <>
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="mb-5 text-lg font-semibold text-slate-800">
                Quotation Items
              </h2>

              <div className="space-y-5">
                {items.map((item, index) => (
                  <div
                    key={item.rfq_item_id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                  >
                    <h3 className="font-semibold text-slate-800">
                      {item.item_name}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Requested quantity: {item.quantity} {item.unit}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Unit Price{" "}
                          <span className="text-red-500">*</span>
                        </label>

                        <input
                          type="number"
                          name="unit_price"
                          value={item.unit_price}
                          onChange={(event) =>
                            handleItemChange(index, event)
                          }
                          min="0"
                          step="0.01"
                          required
                          placeholder="0.00"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Tax Rate (%){" "}
                          <span className="text-red-500">*</span>
                        </label>

                        <input
                          type="number"
                          name="tax_rate"
                          value={item.tax_rate}
                          onChange={(event) =>
                            handleItemChange(index, event)
                          }
                          min="0"
                          max="100"
                          step="0.01"
                          required
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="mb-5 text-lg font-semibold text-slate-800">
                Delivery and Validity
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Delivery Days{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="number"
                    name="delivery_days"
                    value={form.delivery_days}
                    onChange={handleFormChange}
                    min="1"
                    step="1"
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Valid Until{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="datetime-local"
                    name="valid_until"
                    value={form.valid_until}
                    onChange={handleFormChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Document URL
                  </label>

                  <input
                    type="url"
                    name="document_url"
                    value={form.document_url}
                    onChange={handleFormChange}
                    maxLength={500}
                    placeholder="https://example.com/quotation.pdf"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Comments</label>

                  <textarea
                    name="comments"
                    value={form.comments}
                    onChange={handleFormChange}
                    rows={4}
                    placeholder="Add any notes for the procurement team"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !items.length}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
                {submitting ? "Submitting..." : "Submit Quotation"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
