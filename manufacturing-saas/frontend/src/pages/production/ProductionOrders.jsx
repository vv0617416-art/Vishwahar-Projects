import { useEffect, useState } from "react";
import api from "../../api/axios";

const emptyForm = {
  product_id: "",
  order_number: "",
  planned_quantity: "",
  priority: "",
  planned_start_date: "",
  planned_end_date: "",
};

export default function ProductionOrders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [startingId, setStartingId] = useState(null);

  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [selectedOrder, setSelectedOrder] =
    useState(null);

  const [statusHistory, setStatusHistory] =
    useState([]);

  const [showDetails, setShowDetails] =
    useState(false);

  const [showHistory, setShowHistory] =
    useState(false);

  // =========================
  // GET PRODUCTION ORDERS
  // =========================
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/production-orders"
      );

      setOrders(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load production orders."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // GET PRODUCTS
  // =========================
  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");

      setProducts(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      console.error(
        "Unable to load products:",
        err
      );
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

  // =========================
  // FORM CHANGE
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // CREATE ORDER
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        product_id: Number(form.product_id),
        order_number: form.order_number,
        planned_quantity: Number(
          form.planned_quantity
        ),
        priority: form.priority,
        planned_start_date:
          form.planned_start_date,
        planned_end_date:
          form.planned_end_date,
      };

      await api.post(
        "/production-orders",
        payload
      );

      resetForm();
      await fetchOrders();
    } catch (err) {
      const detail =
        err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item.msg)
            .join(", ")
        );
      } else {
        setError(
          detail ||
            "Unable to create production order."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // GET SINGLE ORDER
  // =========================
  const handleViewDetails = async (id) => {
    try {
      setError("");

      const response = await api.get(
        `/production-orders/${id}`
      );

      setSelectedOrder(response.data);
      setShowDetails(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load order details."
      );
    }
  };

  // =========================
  // START ORDER
  // =========================
  const handleStart = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to start this production order?"
    );

    if (!confirmed) return;

    try {
      setStartingId(id);
      setError("");

      await api.post(
        `/production-orders/${id}/start`
      );

      await fetchOrders();
    } catch (err) {
      const detail =
        err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item.msg)
            .join(", ")
        );
      } else {
        setError(
          detail ||
            "Unable to start production order."
        );
      }
    } finally {
      setStartingId(null);
    }
  };

  // =========================
  // STATUS HISTORY
  // =========================
  const handleHistory = async (id) => {
    try {
      setError("");

      const response = await api.get(
        `/production-orders/${id}/status-history`
      );

      const data = response.data;

      if (Array.isArray(data)) {
        setStatusHistory(data);
      } else if (data) {
        setStatusHistory([data]);
      } else {
        setStatusHistory([]);
      }

      setSelectedOrder(
        orders.find(
          (order) => order.id === id
        ) || null
      );

      setShowHistory(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load status history."
      );
    }
  };

  // =========================
  // RESET FORM
  // =========================
  const resetForm = () => {
    setForm(emptyForm);
    setShowForm(false);
  };

  // =========================
  // PRODUCT NAME
  // =========================
  const getProduct = (productId) => {
    return products.find(
      (product) => product.id === productId
    );
  };

  // =========================
  // SEARCH
  // =========================
  const filteredOrders = orders.filter(
    (order) => {
      const product = getProduct(
        order.product_id
      );

      const searchText =
        search.toLowerCase();

      return (
        order.order_number
          ?.toLowerCase()
          .includes(searchText) ||
        order.status
          ?.toLowerCase()
          .includes(searchText) ||
        order.priority
          ?.toLowerCase()
          .includes(searchText) ||
        product?.name
          ?.toLowerCase()
          .includes(searchText) ||
        product?.sku
          ?.toLowerCase()
          .includes(searchText)
      );
    }
  );

  // =========================
  // STATUS STYLE
  // =========================
  const getStatusStyle = (status) => {
    const value =
      status?.toUpperCase();

    switch (value) {
      case "PLANNED":
        return "bg-slate-100 text-slate-700";

      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";

      case "COMPLETED":
        return "bg-green-100 text-green-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // =========================
  // PRIORITY STYLE
  // =========================
  const getPriorityStyle = (priority) => {
    const value =
      priority?.toUpperCase();

    switch (value) {
      case "HIGH":
        return "bg-red-100 text-red-700";

      case "MEDIUM":
        return "bg-amber-100 text-amber-700";

      case "LOW":
        return "bg-green-100 text-green-700";

      case "URGENT":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

        <div>
          <p className="text-sm font-semibold text-blue-600">
            Production
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Production Orders
          </h1>

          <p className="mt-2 text-gray-500">
            Plan, monitor and start manufacturing production orders.
          </p>
        </div>

        <button
          onClick={() =>
            setShowForm(!showForm)
          }
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          {showForm
            ? "Close Form"
            : "+ Create Order"}
        </button>

      </div>

      {/* ================= ERROR ================= */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ================= CREATE FORM ================= */}
      {showForm && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Create Production Order
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Create a new production order for a product.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* PRODUCT */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Product
                </label>

                <select
                  name="product_id"
                  value={form.product_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    Select Product
                  </option>

                  {products.map(
                    (product) => (
                      <option
                        key={product.id}
                        value={product.id}
                      >
                        {product.name}
                        {product.sku
                          ? ` (${product.sku})`
                          : ""}
                      </option>
                    )
                  )}
                </select>
              </div>

              {/* ORDER NUMBER */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Order Number
                </label>

                <input
                  type="text"
                  name="order_number"
                  value={form.order_number}
                  onChange={handleChange}
                  placeholder="e.g. XYZ-PO-001"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* PLANNED QUANTITY */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Planned Quantity
                </label>

                <input
                  type="number"
                  name="planned_quantity"
                  value={form.planned_quantity}
                  onChange={handleChange}
                  placeholder="e.g. 100"
                  min="1"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* PRIORITY */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Priority
                </label>

                <input
                  type="text"
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  placeholder="e.g. HIGH"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 uppercase outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Enter the priority value expected by your backend.
                </p>
              </div>

              {/* START DATE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Planned Start Date
                </label>

                <input
                  type="date"
                  name="planned_start_date"
                  value={
                    form.planned_start_date
                  }
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* END DATE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Planned End Date
                </label>

                <input
                  type="date"
                  name="planned_end_date"
                  value={
                    form.planned_end_date
                  }
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>

            {/* BUTTONS */}
            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Creating..."
                  : "Create Order"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ================= ORDER LIST ================= */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        {/* LIST HEADER */}
        <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 md:flex-row md:items-center md:justify-between">

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Production Order List
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredOrders.length} order(s)
            </p>
          </div>

          <div className="flex gap-3">

            <input
              type="text"
              placeholder="Search orders..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              onClick={fetchOrders}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Refresh
            </button>

          </div>

        </div>

        {/* TABLE */}
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading production orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center">

            <div className="text-4xl">
              🏭
            </div>

            <p className="mt-4 font-semibold text-gray-700">
              No production orders found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Create a production order to get started.
            </p>

          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">

                <tr>
                  <th className="px-6 py-4">
                    Order
                  </th>

                  <th className="px-6 py-4">
                    Product
                  </th>

                  <th className="px-6 py-4">
                    Quantity
                  </th>

                  <th className="px-6 py-4">
                    Priority
                  </th>

                  <th className="px-6 py-4">
                    Schedule
                  </th>

                  <th className="px-6 py-4">
                    Status
                  </th>

                  <th className="px-6 py-4 text-right">
                    Actions
                  </th>
                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredOrders.map(
                  (order) => {

                    const product =
                      getProduct(
                        order.product_id
                      );

                    return (
                      <tr
                        key={order.id}
                        className="transition hover:bg-gray-50"
                      >

                        {/* ORDER */}
                        <td className="px-6 py-4">

                          <div className="font-semibold text-gray-900">
                            {order.order_number}
                          </div>

                          <div className="mt-1 text-xs text-gray-500">
                            ID: {order.id}
                          </div>

                        </td>

                        {/* PRODUCT */}
                        <td className="px-6 py-4">

                          <div className="font-semibold text-gray-900">
                            {product?.name ||
                              `Product #${order.product_id}`}
                          </div>

                          {product?.sku && (
                            <div className="mt-1 text-xs text-gray-500">
                              SKU: {product.sku}
                            </div>
                          )}

                        </td>

                        {/* QUANTITY */}
                        <td className="px-6 py-4">

                          <span className="font-semibold text-gray-900">
                            {order.planned_quantity}
                          </span>

                        </td>

                        {/* PRIORITY */}
                        <td className="px-6 py-4">

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(
                              order.priority
                            )}`}
                          >
                            {order.priority}
                          </span>

                        </td>

                        {/* SCHEDULE */}
                        <td className="px-6 py-4">

                          <div className="text-sm text-gray-700">
                            {order.planned_start_date}
                          </div>

                          <div className="mt-1 text-xs text-gray-500">
                            to{" "}
                            {order.planned_end_date}
                          </div>

                        </td>

                        {/* STATUS */}
                        <td className="px-6 py-4">

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>

                        </td>

                        {/* ACTIONS */}
                        <td className="px-6 py-4">

                          <div className="flex flex-wrap justify-end gap-2">

                            <button
                              onClick={() =>
                                handleViewDetails(
                                  order.id
                                )
                              }
                              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                            >
                              View
                            </button>

                            <button
                              onClick={() =>
                                handleHistory(
                                  order.id
                                )
                              }
                              className="rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 text-sm font-medium text-purple-600 hover:bg-purple-100"
                            >
                              History
                            </button>

                            {order.status
                              ?.toUpperCase() !==
                              "COMPLETED" &&
                              order.status
                                ?.toUpperCase() !==
                                "CANCELLED" && (
                                <button
                                  onClick={() =>
                                    handleStart(
                                      order.id
                                    )
                                  }
                                  disabled={
                                    startingId ===
                                    order.id
                                  }
                                  className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-60"
                                >
                                  {startingId ===
                                  order.id
                                    ? "Starting..."
                                    : "Start"}
                                </button>
                              )}

                          </div>

                        </td>

                      </tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* ================= DETAILS MODAL ================= */}
      {showDetails && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-6 flex items-start justify-between">

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Production Order Details
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {selectedOrder.order_number}
                </p>
              </div>

              <button
                onClick={() =>
                  setShowDetails(false)
                }
                className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>

            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Order ID
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {selectedOrder.id}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Product ID
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {selectedOrder.product_id}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Planned Quantity
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {selectedOrder.planned_quantity}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Priority
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {selectedOrder.priority}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Status
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {selectedOrder.status}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Organization ID
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {selectedOrder.organization_id}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Planned Start
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {selectedOrder.planned_start_date}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Planned End
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {selectedOrder.planned_end_date}
                </p>
              </div>

            </div>

            <div className="mt-6 flex justify-end">

              <button
                onClick={() =>
                  setShowDetails(false)
                }
                className="rounded-xl bg-gray-900 px-5 py-3 font-semibold text-white hover:bg-gray-800"
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ================= HISTORY MODAL ================= */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-6 flex items-start justify-between">

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Status History
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {selectedOrder?.order_number ||
                    "Production Order"}
                </p>
              </div>

              <button
                onClick={() =>
                  setShowHistory(false)
                }
                className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>

            </div>

            {statusHistory.length === 0 ? (
              <div className="rounded-xl bg-gray-50 p-8 text-center">

                <p className="font-semibold text-gray-700">
                  No status history found.
                </p>

              </div>
            ) : (
              <div className="space-y-3">

                {statusHistory.map(
                  (item, index) => {

                    if (
                      typeof item !==
                      "object"
                    ) {
                      return (
                        <div
                          key={index}
                          className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                        >
                          <p className="text-sm text-gray-700">
                            {String(item)}
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={
                          item.id ||
                          index
                        }
                        className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                      >

                        <div className="flex items-center justify-between">

                          <span className="font-semibold text-gray-900">
                            {item.status ||
                              item.new_status ||
                              "Status"}
                          </span>

                          <span className="text-xs text-gray-500">
                            {item.created_at ||
                              item.changed_at ||
                              ""}
                          </span>

                        </div>

                        {item.previous_status && (
                          <p className="mt-2 text-sm text-gray-500">
                            Previous:{" "}
                            {item.previous_status}
                          </p>
                        )}

                      </div>
                    );
                  }
                )}

              </div>
            )}

            <div className="mt-6 flex justify-end">

              <button
                onClick={() =>
                  setShowHistory(false)
                }
                className="rounded-xl bg-gray-900 px-5 py-3 font-semibold text-white hover:bg-gray-800"
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}