
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  RefreshCw,
  ShoppingCart,
  Plus,
  Eye,
  ArrowLeft,
  FileText,
  CheckCircle,
  XCircle,
  Download,
} from "lucide-react";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function PurchaseOrders() {
  const { user } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [quotationId, setQuotationId] = useState("4");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [approvalComments, setApprovalComments] = useState("");
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const role = String(user?.role || "").toLowerCase();
  const canCreate = role === "procurement_manager";
  const canApprove = role === "approver";

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  async function loadOrders() {
    try {
      setLoading(true);

      const response = await api.get("/purchase-orders/");

      setOrders(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      console.error(
        "Load purchase orders error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.detail ||
          "Failed to load purchase orders."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleView(orderId) {
    try {
      setDetailsLoading(true);
      setSelectedOrder(null);
      setApprovalComments("");

      const response = await api.get(
        `/purchase-orders/${orderId}`
      );

      setSelectedOrder(response.data);
    } catch (error) {
      console.error(
        "Purchase order details error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.detail ||
          "Failed to load purchase order details."
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();

    const id = Number(quotationId);

    if (!Number.isInteger(id) || id <= 0) {
      toast.error("Enter a valid quotation ID.");
      return;
    }

    try {
      setCreating(true);

      const response = await api.post("/purchase-orders/", {
        quotation_id: id,
      });

      toast.success(
        `Purchase Order ${response.data.po_number} created successfully.`
      );

      await loadOrders();
      await handleView(response.data.id);
    } catch (error) {
      console.error(
        "Create purchase order error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.detail ||
          "Failed to create purchase order."
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleDecision(decision) {
    if (!selectedOrder?.id) {
      toast.error("Select a purchase order first.");
      return;
    }

    if (
      String(selectedOrder.status || "").toUpperCase() !==
      "PENDING_APPROVAL"
    ) {
      toast.error("Only pending purchase orders can be decided.");
      return;
    }

    if (decision === "REJECTED" && !approvalComments.trim()) {
      toast.error("Please enter a reason before rejecting.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${decision.toLowerCase()} purchase order ${selectedOrder.po_number}?`
    );

    if (!confirmed) return;

    try {
      setDecisionLoading(true);

      const response = await api.patch(
        `/purchase-orders/${selectedOrder.id}/decision`,
        {
          decision,
          approval_comments: approvalComments.trim() || null,
        }
      );

      toast.success(
        `Purchase order ${decision.toLowerCase()} successfully.`
      );

      setSelectedOrder(response.data);
      await loadOrders();
    } catch (error) {
      console.error(
        "Purchase order decision error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.detail ||
          `Failed to ${decision.toLowerCase()} purchase order.`
      );
    } finally {
      setDecisionLoading(false);
    }
  }

  async function handleDownloadPDF(orderId, poNumber) {
    try {
      setDownloading(true);

      const response = await api.get(
        `/purchase-orders/${orderId}/pdf`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = blobUrl;
      link.download = `${poNumber || `purchase-order-${orderId}`}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(blobUrl);

      toast.success("Purchase Order PDF downloaded.");
    } catch (error) {
      console.error("PDF download error:", error);

      toast.error(
        "Failed to download PDF. Check the backend PDF endpoint."
      );
    } finally {
      setDownloading(false);
    }
  }

  function formatAmount(value) {
    if (value === null || value === undefined) {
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

    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleString("en-IN");
  }

  function statusClass(status) {
    const value = String(status || "").toUpperCase();

    if (value === "APPROVED" || value === "RECOMMENDED") {
      return "bg-green-100 text-green-700";
    }

    if (value === "REJECTED") {
      return "bg-red-100 text-red-700";
    }

    return "bg-amber-100 text-amber-700";
  }

  const isPendingApproval =
    String(selectedOrder?.status || "").toUpperCase() ===
    "PENDING_APPROVAL";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Purchase Orders
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Create, review, download, and track purchase orders.
        </p>
      </div>

      {canCreate && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Plus className="text-blue-600" size={21} />

            <h2 className="text-lg font-semibold text-slate-800">
              Create Purchase Order
            </h2>
          </div>

          <form
            onSubmit={handleCreate}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="quotationId"
                className="block text-sm font-medium text-slate-700"
              >
                Recommended Quotation ID
              </label>

              <input
                id="quotationId"
                type="number"
                min="1"
                required
                value={quotationId}
                onChange={(event) =>
                  setQuotationId(event.target.value)
                }
                className={inputClass}
              />

              <p className="mt-1 text-xs text-slate-500">
                Enter the ID of a recommended quotation.
              </p>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {creating ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <ShoppingCart size={17} />
              )}

              {creating ? "Creating..." : "Create Purchase Order"}
            </button>
          </form>
        </section>
      )}

      {selectedOrder && (
        <section className="overflow-hidden rounded-xl border border-blue-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
            <div className="flex items-center gap-2">
              <FileText size={22} className="text-blue-600" />

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Purchase Order Details
                </h2>

                <p className="text-sm text-slate-500">
                  {selectedOrder.po_number}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  handleDownloadPDF(
                    selectedOrder.id,
                    selectedOrder.po_number
                  )
                }
                disabled={downloading}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {downloading ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Download size={16} />
                )}

                {downloading ? "Downloading..." : "Download PDF"}
              </button>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft size={16} />
                Back to List
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["PO Number", selectedOrder.po_number],
              ["RFQ ID", selectedOrder.rfq_id],
              ["Quotation ID", selectedOrder.quotation_id],
              ["Vendor ID", selectedOrder.vendor_id],
              ["Created Date", formatDate(selectedOrder.created_at)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg bg-slate-50 p-4"
              >
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {value ?? "—"}
                </p>
              </div>
            ))}

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Status</p>

              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                  selectedOrder.status
                )}`}
              >
                {selectedOrder.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 px-5 pb-5 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Subtotal</p>
              <p className="mt-1 text-lg font-semibold">
                {formatAmount(selectedOrder.subtotal)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Tax Amount</p>
              <p className="mt-1 text-lg font-semibold">
                {formatAmount(selectedOrder.tax_amount)}
              </p>
            </div>

            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm text-slate-600">Grand Total</p>
              <p className="mt-1 text-xl font-bold text-blue-700">
                {formatAmount(selectedOrder.grand_total)}
              </p>
            </div>
          </div>

          {selectedOrder.approval_comments && (
            <div className="mx-5 mb-5 rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-700">
                Approval Comments
              </p>

              <p className="mt-1 text-sm text-slate-600">
                {selectedOrder.approval_comments}
              </p>
            </div>
          )}

          <div className="border-t border-slate-200 p-5">
            <h3 className="mb-4 font-semibold text-slate-800">
              Purchase Order Items
            </h3>

            {!selectedOrder.items?.length ? (
              <p className="text-sm text-slate-500">
                No items found for this purchase order.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-slate-600">
                      <th className="px-4 py-3">Item</th>
                      <th className="px-4 py-3">Quantity</th>
                      <th className="px-4 py-3">Unit</th>
                      <th className="px-4 py-3">Unit Price</th>
                      <th className="px-4 py-3">Tax (%)</th>
                      <th className="px-4 py-3">Subtotal</th>
                      <th className="px-4 py-3">Tax Amount</th>
                      <th className="px-4 py-3">Total</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {selectedOrder.items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 font-medium">
                          {item.item_name}
                        </td>

                        <td className="px-4 py-3">
                          {item.quantity}
                        </td>

                        <td className="px-4 py-3">
                          {item.unit}
                        </td>

                        <td className="px-4 py-3">
                          {formatAmount(item.unit_price)}
                        </td>

                        <td className="px-4 py-3">
                          {item.tax_rate}%
                        </td>

                        <td className="px-4 py-3">
                          {formatAmount(item.subtotal)}
                        </td>

                        <td className="px-4 py-3">
                          {formatAmount(item.tax_amount)}
                        </td>

                        <td className="px-4 py-3 font-semibold">
                          {formatAmount(item.total_amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {canApprove && isPendingApproval && (
            <div className="border-t border-slate-200 bg-amber-50/50 p-5">
              <h3 className="text-lg font-bold text-slate-900">
                Purchase Order Approval
              </h3>

              <p className="mt-1 text-sm text-slate-600">
                Review the order details before approving or rejecting.
              </p>

              <div className="mt-4">
                <label
                  htmlFor="approvalComments"
                  className="block text-sm font-medium text-slate-700"
                >
                  Approval Comments
                </label>

                <textarea
                  id="approvalComments"
                  value={approvalComments}
                  onChange={(event) =>
                    setApprovalComments(event.target.value)
                  }
                  rows={3}
                  placeholder="Enter approval notes or rejection reason..."
                  className={inputClass}
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={decisionLoading}
                  onClick={() => handleDecision("APPROVED")}
                  className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  {decisionLoading ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <CheckCircle size={16} />
                  )}

                  Approve Purchase Order
                </button>

                <button
                  type="button"
                  disabled={decisionLoading}
                  onClick={() => handleDecision("REJECTED")}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {decisionLoading ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <XCircle size={16} />
                  )}

                  Reject Purchase Order
                </button>
              </div>
            </div>
          )}

          {canApprove && !isPendingApproval && (
            <div className="border-t border-slate-200 p-5">
              <p className="text-sm text-slate-600">
                This purchase order has already been decided.
                Current status: <strong>{selectedOrder.status}</strong>
              </p>
            </div>
          )}
        </section>
      )}

      {detailsLoading && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-10 text-slate-500">
          <RefreshCw size={20} className="mr-2 animate-spin" />
          Loading purchase order details...
        </div>
      )}

      {!selectedOrder && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 p-5">
            <div>
              <h2 className="font-semibold text-slate-800">
                Purchase Order List
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {orders.length} purchase order(s)
              </p>
            </div>

            <button
              type="button"
              onClick={loadOrders}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12 text-slate-500">
              <RefreshCw size={20} className="mr-2 animate-spin" />
              Loading purchase orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-10 text-center">
              <ShoppingCart
                size={32}
                className="mx-auto text-slate-400"
              />

              <p className="mt-3 font-semibold text-slate-700">
                No purchase orders found
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left text-slate-600">
                    <th className="px-4 py-3 font-semibold">PO Number</th>
                    <th className="px-4 py-3 font-semibold">RFQ ID</th>
                    <th className="px-4 py-3 font-semibold">Quotation ID</th>
                    <th className="px-4 py-3 font-semibold">Grand Total</th>
                    <th className="px-4 py-3 font-semibold">Created Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-4 py-4 font-semibold text-slate-800">
                        {order.po_number}
                      </td>

                      <td className="px-4 py-4">
                        {order.rfq_id}
                      </td>

                      <td className="px-4 py-4">
                        {order.quotation_id}
                      </td>

                      <td className="px-4 py-4 font-semibold">
                        {formatAmount(order.grand_total)}
                      </td>

                      <td className="px-4 py-4">
                        {formatDate(order.created_at)}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => handleView(order.id)}
                          disabled={detailsLoading}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
