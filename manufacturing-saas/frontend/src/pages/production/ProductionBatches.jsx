import { useEffect, useState } from "react";
import api from "../../api/axios";

const emptyForm = {
  production_order_id: "",
  batch_number: "",
  planned_quantity: "",
};

const emptyQuantities = {
  produced_quantity: "",
  rejected_quantity: "",
};

export default function ProductionBatches() {
  const [orders, setOrders] = useState([]);
  const [batch, setBatch] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [quantities, setQuantities] =
    useState(emptyQuantities);

  const [batchId, setBatchId] = useState("");

  // Material Consumption
  const [materialId, setMaterialId] = useState("");
  const [actualQuantity, setActualQuantity] = useState("");

  // Operator Assignment
  const [operatorId, setOperatorId] = useState("");

  const [loadingOrders, setLoadingOrders] =
    useState(true);

  const [loadingBatch, setLoadingBatch] =
    useState(false);

  const [saving, setSaving] = useState(false);

  const [updatingQuantity, setUpdatingQuantity] =
    useState(false);

  const [consumingMaterial, setConsumingMaterial] =
    useState(false);

  const [assigningOperator, setAssigningOperator] =
    useState(false);

  const [actionLoading, setActionLoading] =
    useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreateForm, setShowCreateForm] =
    useState(false);

  const [showQuantityForm, setShowQuantityForm] =
    useState(false);

  // =========================
  // GET PRODUCTION ORDERS
  // =========================

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);

      const response = await api.get(
        "/production-orders"
      );

      setOrders(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      console.error(
        "Unable to load production orders:",
        err
      );
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // =========================
  // FORM CHANGE
  // =========================

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // QUANTITY CHANGE
  // =========================

  const handleQuantityChange = (e) => {
    const { name, value } = e.target;

    setQuantities((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // CREATE BATCH
  // =========================

  const handleCreateBatch = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        production_order_id: Number(
          form.production_order_id
        ),
        batch_number: form.batch_number,
        planned_quantity: Number(
          form.planned_quantity
        ),
      };

      const response = await api.post(
        "/production-batches",
        payload
      );

      setBatch(response.data);

      setSuccess(
        "Production batch created successfully."
      );

      setForm(emptyForm);
      setShowCreateForm(false);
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
            "Unable to create production batch."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // GET BATCH BY ID
  // =========================

  const handleGetBatch = async (e) => {
    e?.preventDefault();

    if (!batchId) {
      setError("Please enter a batch ID.");
      return;
    }

    try {
      setLoadingBatch(true);
      setError("");
      setSuccess("");

      const response = await api.get(
        `/production-batches/${batchId}`
      );

      setBatch(response.data);

      setQuantities({
        produced_quantity:
          response.data.produced_quantity ?? "",
        rejected_quantity:
          response.data.rejected_quantity ?? "",
      });
    } catch (err) {
      setBatch(null);

      setError(
        err.response?.data?.detail ||
          "Production batch not found."
      );
    } finally {
      setLoadingBatch(false);
    }
  };

  // =========================
  // START BATCH
  // =========================

  const handleStart = async () => {
    if (!batch) return;

    const confirmed = window.confirm(
      `Start production batch ${batch.batch_number}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading("start");
      setError("");
      setSuccess("");

      await api.post(
        `/production-batches/${batch.id}/start`
      );

      setSuccess(
        "Production batch started successfully."
      );

      await refreshCurrentBatch();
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
            "Unable to start production batch."
        );
      }
    } finally {
      setActionLoading("");
    }
  };

  // =========================
  // COMPLETE BATCH
  // =========================

  const handleComplete = async () => {
    if (!batch) return;

    const confirmed = window.confirm(
      `Complete production batch ${batch.batch_number}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading("complete");
      setError("");
      setSuccess("");

      await api.post(
        `/production-batches/${batch.id}/complete`
      );

      setSuccess(
        "Production batch completed successfully."
      );

      await refreshCurrentBatch();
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
            "Unable to complete production batch."
        );
      }
    } finally {
      setActionLoading("");
    }
  };

  // =========================
  // UPDATE PRODUCTION QUANTITY
  // PUT /batches/{batch_id}/quantity
  // =========================

  const handleUpdateQuantities = async (e) => {
    e.preventDefault();

    if (!batch) return;

    if (
      quantities.produced_quantity === "" ||
      quantities.rejected_quantity === ""
    ) {
      setError(
        "Please enter produced and rejected quantities."
      );
      return;
    }

    try {
      setUpdatingQuantity(true);
      setError("");
      setSuccess("");

      const payload = {
        produced_quantity: Number(
          quantities.produced_quantity
        ),
        rejected_quantity: Number(
          quantities.rejected_quantity
        ),
      };

      await api.put(
        `/batches/${batch.id}/quantity`,
        payload
      );

      setSuccess(
        "Production quantities updated successfully."
      );

      setShowQuantityForm(false);

      await refreshCurrentBatch();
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
            "Unable to update production quantities."
        );
      }
    } finally {
      setUpdatingQuantity(false);
    }
  };

  // =========================
  // CONSUME MATERIAL
  // POST /batches/{batch_id}/consume-material
  // =========================

  const handleConsumeMaterial = async (e) => {
    e.preventDefault();

    if (!batch) {
      setError("Please select a batch first.");
      return;
    }

    if (!materialId) {
      setError("Please enter Material ID.");
      return;
    }

    if (
      !actualQuantity ||
      Number(actualQuantity) <= 0
    ) {
      setError(
        "Actual quantity must be greater than 0."
      );
      return;
    }

    try {
      setConsumingMaterial(true);
      setError("");
      setSuccess("");

      const payload = {
        material_id: Number(materialId),
        actual_quantity: Number(actualQuantity),
      };

      const response = await api.post(
        `/batches/${batch.id}/consume-material`,
        payload
      );

      setSuccess(
        typeof response.data === "string"
          ? response.data
          : "Material consumed successfully."
      );

      setMaterialId("");
      setActualQuantity("");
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
            "Unable to consume material."
        );
      }
    } finally {
      setConsumingMaterial(false);
    }
  };

  // =========================
  // ASSIGN OPERATOR
  // POST /batches/{batch_id}/assign-operator
  // =========================

  const handleAssignOperator = async (e) => {
    e.preventDefault();

    if (!batch) {
      setError("Please select a batch first.");
      return;
    }

    if (!operatorId) {
      setError("Please enter Operator ID.");
      return;
    }

    try {
      setAssigningOperator(true);
      setError("");
      setSuccess("");

      const payload = {
        operator_id: Number(operatorId),
      };

      const response = await api.post(
        `/batches/${batch.id}/assign-operator`,
        payload
      );

      setSuccess(
        typeof response.data === "string"
          ? response.data
          : "Operator assigned successfully."
      );

      setOperatorId("");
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
            "Unable to assign operator."
        );
      }
    } finally {
      setAssigningOperator(false);
    }
  };

  // =========================
  // REFRESH CURRENT BATCH
  // =========================

  const refreshCurrentBatch = async () => {
    if (!batch?.id) return;

    const response = await api.get(
      `/production-batches/${batch.id}`
    );

    setBatch(response.data);

    setQuantities({
      produced_quantity:
        response.data.produced_quantity ?? "",
      rejected_quantity:
        response.data.rejected_quantity ?? "",
    });
  };

  // =========================
  // RESET
  // =========================

  const resetBatch = () => {
    setBatch(null);
    setBatchId("");
    setQuantities(emptyQuantities);

    setMaterialId("");
    setActualQuantity("");
    setOperatorId("");

    setError("");
    setSuccess("");
  };

  // =========================
  // STATUS STYLE
  // =========================

  const getStatusStyle = (status) => {
    switch (status?.toUpperCase()) {
      case "PLANNED":
        return "bg-slate-100 text-slate-700";

      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";

      case "COMPLETED":
        return "bg-green-100 text-green-700";

      case "APPROVED":
        return "bg-purple-100 text-purple-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // =========================
  // PROGRESS
  // =========================

  const getProgress = () => {
    if (!batch?.planned_quantity) return 0;

    const value =
      (batch.produced_quantity /
        batch.planned_quantity) *
      100;

    return Math.min(
      Math.max(value, 0),
      100
    );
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
            Production Batches
          </h1>

          <p className="mt-2 text-gray-500">
            Create, start, complete and track production batches.
          </p>
        </div>

        <button
          onClick={() =>
            setShowCreateForm(!showCreateForm)
          }
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          {showCreateForm
            ? "Close Form"
            : "+ Create Batch"}
        </button>
      </div>

      {/* ================= ERROR ================= */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ================= SUCCESS ================= */}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* ================= CREATE FORM ================= */}

      {showCreateForm && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Create Production Batch
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Create a batch under an existing production order.
            </p>
          </div>

          <form
            onSubmit={handleCreateBatch}
            className="space-y-5"
          >
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Production Order
              </label>

              <select
                name="production_order_id"
                value={form.production_order_id}
                onChange={handleFormChange}
                required
                disabled={loadingOrders}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  {loadingOrders
                    ? "Loading orders..."
                    : "Select Production Order"}
                </option>

                {orders.map((order) => (
                  <option
                    key={order.id}
                    value={order.id}
                  >
                    {order.order_number} — Qty:{" "}
                    {order.planned_quantity}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Batch Number
                </label>

                <input
                  type="text"
                  name="batch_number"
                  value={form.batch_number}
                  onChange={handleFormChange}
                  placeholder="e.g. XYZ-BATCH-001"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Planned Quantity
                </label>

                <input
                  type="number"
                  name="planned_quantity"
                  value={form.planned_quantity}
                  onChange={handleFormChange}
                  placeholder="e.g. 100"
                  min="1"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setForm(emptyForm);
                  setShowCreateForm(false);
                }}
                className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving
                  ? "Creating..."
                  : "Create Batch"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= LOOKUP BATCH ================= */}

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-900">
            Find Production Batch
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Enter a batch ID to view and manage its details.
          </p>
        </div>

        <form
          onSubmit={handleGetBatch}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="number"
            value={batchId}
            onChange={(e) =>
              setBatchId(e.target.value)
            }
            placeholder="Enter Batch ID"
            min="1"
            required
            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <button
            type="submit"
            disabled={loadingBatch}
            className="rounded-xl bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {loadingBatch
              ? "Loading..."
              : "Find Batch"}
          </button>

          {batch && (
            <button
              type="button"
              onClick={resetBatch}
              className="rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {/* ================= BATCH DETAILS ================= */}

      {batch && (
        <div className="space-y-6">

          {/* TOP CARD */}

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {batch.batch_number}
                  </h2>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      batch.status
                    )}`}
                  >
                    {batch.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-gray-500">
                  Batch ID: {batch.id} · Production Order ID:{" "}
                  {batch.production_order_id}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {batch.status?.toUpperCase() !==
                  "COMPLETED" &&
                  batch.status?.toUpperCase() !==
                    "APPROVED" && (
                    <button
                      onClick={handleStart}
                      disabled={
                        actionLoading === "start"
                      }
                      className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {actionLoading === "start"
                        ? "Starting..."
                        : "Start Batch"}
                    </button>
                  )}

                {batch.status?.toUpperCase() ===
                  "IN_PROGRESS" && (
                  <button
                    onClick={handleComplete}
                    disabled={
                      actionLoading === "complete"
                    }
                    className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                  >
                    {actionLoading === "complete"
                      ? "Completing..."
                      : "Complete Batch"}
                  </button>
                )}
              </div>
            </div>

            {/* STATS */}

            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-gray-500">
                  Planned
                </p>

                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {batch.planned_quantity}
                </p>
              </div>

              <div className="rounded-xl bg-green-50 p-4">
                <p className="text-xs text-green-600">
                  Produced
                </p>

                <p className="mt-1 text-2xl font-bold text-green-700">
                  {batch.produced_quantity}
                </p>
              </div>

              <div className="rounded-xl bg-red-50 p-4">
                <p className="text-xs text-red-600">
                  Rejected
                </p>

                <p className="mt-1 text-2xl font-bold text-red-700">
                  {batch.rejected_quantity}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-4">
                <p className="text-xs text-blue-600">
                  Progress
                </p>

                <p className="mt-1 text-2xl font-bold text-blue-700">
                  {getProgress().toFixed(0)}%
                </p>
              </div>
            </div>

            {/* PROGRESS BAR */}

            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-gray-700">
                  Production Progress
                </span>

                <span className="text-gray-500">
                  {batch.produced_quantity} /{" "}
                  {batch.planned_quantity}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{
                    width: `${getProgress()}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* ================= PRODUCTION QUANTITY ================= */}

          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Production Quantities
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Update produced and rejected quantities.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowQuantityForm(
                    !showQuantityForm
                  )
                }
                className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-100"
              >
                {showQuantityForm
                  ? "Close"
                  : "Update Quantities"}
              </button>
            </div>

            {showQuantityForm && (
              <form
                onSubmit={handleUpdateQuantities}
                className="p-6"
              >
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Produced Quantity
                    </label>

                    <input
                      type="number"
                      name="produced_quantity"
                      value={
                        quantities.produced_quantity
                      }
                      onChange={
                        handleQuantityChange
                      }
                      min="0"
                      required
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Rejected Quantity
                    </label>

                    <input
                      type="number"
                      name="rejected_quantity"
                      value={
                        quantities.rejected_quantity
                      }
                      onChange={
                        handleQuantityChange
                      }
                      min="0"
                      required
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="submit"
                    disabled={updatingQuantity}
                    className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {updatingQuantity
                      ? "Updating..."
                      : "Save Quantities"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* ================= MATERIAL CONSUMPTION ================= */}

          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-lg font-bold text-gray-900">
                Material Consumption
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Record the actual material consumed for this batch.
              </p>
            </div>

            <form
              onSubmit={handleConsumeMaterial}
              className="p-6"
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Material ID
                  </label>

                  <input
                    type="number"
                    value={materialId}
                    onChange={(e) =>
                      setMaterialId(e.target.value)
                    }
                    placeholder="e.g. 2"
                    min="1"
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Actual Quantity
                  </label>

                  <input
                    type="number"
                    value={actualQuantity}
                    onChange={(e) =>
                      setActualQuantity(e.target.value)
                    }
                    placeholder="e.g. 100"
                    min="0.01"
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="submit"
                  disabled={consumingMaterial}
                  className="rounded-xl bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                >
                  {consumingMaterial
                    ? "Consuming..."
                    : "Consume Material"}
                </button>
              </div>
            </form>
          </div>

          {/* ================= OPERATOR ASSIGNMENT ================= */}

          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-lg font-bold text-gray-900">
                Operator Assignment
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Assign an operator to this production batch.
              </p>
            </div>

            <form
              onSubmit={handleAssignOperator}
              className="p-6"
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Operator ID
                  </label>

                  <input
                    type="number"
                    value={operatorId}
                    onChange={(e) =>
                      setOperatorId(e.target.value)
                    }
                    placeholder="e.g. 10"
                    min="1"
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={assigningOperator}
                    className="w-full rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
                  >
                    {assigningOperator
                      ? "Assigning..."
                      : "Assign Operator"}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* ================= TIMELINE ================= */}

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Batch Timeline
            </h2>

            <div className="mt-5 space-y-4">
              <div className="flex gap-4">
                <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-blue-600" />

                <div>
                  <p className="font-semibold text-gray-800">
                    Batch Created
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Batch was created for production order{" "}
                    #{batch.production_order_id}.
                  </p>
                </div>
              </div>

              {batch.started_at && (
                <div className="flex gap-4">
                  <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-blue-600" />

                  <div>
                    <p className="font-semibold text-gray-800">
                      Production Started
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {new Date(
                        batch.started_at
                      ).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              {batch.completed_at && (
                <div className="flex gap-4">
                  <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-green-600" />

                  <div>
                    <p className="font-semibold text-gray-800">
                      Production Completed
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {new Date(
                        batch.completed_at
                      ).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= EMPTY STATE ================= */}

      {!batch && !showCreateForm && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <div className="text-5xl">
            🏭
          </div>

          <h2 className="mt-4 text-lg font-bold text-gray-800">
            No batch selected
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            Create a new production batch or enter an existing Batch ID above to manage its production details.
          </p>
        </div>
      )}
    </div>
  );
}