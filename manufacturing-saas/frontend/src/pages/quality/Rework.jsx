import { useState } from "react";
import api from "../../api/axios";

export default function Rework() {
  const [batchId, setBatchId] = useState("");
  const [reworkId, setReworkId] = useState("");

  const [reason, setReason] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const clearMessages = () => {
    setMessage("");
    setError("");
  };

  // =========================================================
  // APPROVE BATCH
  // =========================================================

  const handleApproveBatch = async () => {
    clearMessages();

    if (!batchId) {
      setError("Please enter Batch ID");
      return;
    }

    try {
      const response = await api.post(
        `/batches/${batchId}/approve`
      );

      setMessage(
        typeof response.data === "string"
          ? response.data
          : "Batch approved successfully"
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to approve batch"
      );
    }
  };

  // =========================================================
  // REJECT BATCH
  // =========================================================

  const handleRejectBatch = async () => {
    clearMessages();

    if (!batchId) {
      setError("Please enter Batch ID");
      return;
    }

    try {
      const response = await api.post(
        `/batches/${batchId}/reject`
      );

      setMessage(
        typeof response.data === "string"
          ? response.data
          : "Batch rejected successfully"
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to reject batch"
      );
    }
  };

  // =========================================================
  // CREATE REWORK
  // =========================================================

  const handleCreateRework = async () => {
    clearMessages();

    if (!batchId) {
      setError("Please enter Batch ID");
      return;
    }

    if (!reason.trim()) {
      setError("Please enter rework reason");
      return;
    }

    if (!quantity || quantity < 1) {
      setError("Quantity must be at least 1");
      return;
    }

    try {
      const response = await api.post(
        `/batches/${batchId}/rework`,
        {
          reason,
          quantity: Number(quantity),
        }
      );

      setMessage(
        typeof response.data === "string"
          ? response.data
          : "Rework order created successfully"
      );

      // If backend returns rework_order_id,
      // automatically fill the Rework ID field.
      if (response.data?.rework_order_id) {
        setReworkId(
          String(response.data.rework_order_id)
        );
      }

      setReason("");
      setQuantity(1);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to create rework order"
      );
    }
  };

  // =========================================================
  // START REWORK
  // =========================================================

  const handleStartRework = async () => {
    clearMessages();

    if (!reworkId) {
      setError("Please enter Rework ID");
      return;
    }

    try {
      const response = await api.post(
        `/rework-orders/${reworkId}/start`
      );

      setMessage(
        typeof response.data === "string"
          ? response.data
          : "Rework started successfully"
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to start rework"
      );
    }
  };

  // =========================================================
  // COMPLETE REWORK
  // =========================================================

  const handleCompleteRework = async () => {
    clearMessages();

    if (!reworkId) {
      setError("Please enter Rework ID");
      return;
    }

    try {
      const response = await api.post(
        `/rework-orders/${reworkId}/complete`
      );

      setMessage(
        typeof response.data === "string"
          ? response.data
          : "Rework completed successfully"
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to complete rework"
      );
    }
  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="p-6 space-y-6">

      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Batch Approval & Rework
        </h1>

        <p className="text-gray-500 mt-1">
          Approve or reject completed batches and manage rework orders.
        </p>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="rounded-lg bg-green-100 border border-green-300 px-4 py-3 text-green-700">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="rounded-lg bg-red-100 border border-red-300 px-4 py-3 text-red-700">
          {Array.isArray(error)
            ? error.map((item, index) => (
                <div key={index}>
                  {item.msg || "Validation error"}
                </div>
              ))
            : typeof error === "object"
            ? error.message || JSON.stringify(error)
            : error}
        </div>
      )}

      {/* =====================================================
          BATCH APPROVAL & REJECTION
      ====================================================== */}

      <div className="bg-white rounded-xl shadow-sm border p-6">

        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Batch Approval & Rejection
        </h2>

        <div className="flex flex-col md:flex-row gap-4">

          <input
            type="number"
            placeholder="Enter Batch ID"
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="border rounded-lg px-4 py-2 flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* APPROVE */}
          <button
            onClick={handleApproveBatch}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
          >
            Approve Batch
          </button>

          {/* REJECT */}
          <button
            onClick={handleRejectBatch}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg"
          >
            Reject Batch
          </button>

        </div>
      </div>

      {/* =====================================================
          CREATE REWORK
      ====================================================== */}

      <div className="bg-white rounded-xl shadow-sm border p-6">

        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Create Rework Order
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <input
            type="number"
            placeholder="Batch ID"
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="text"
            placeholder="Rework Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="number"
            min="1"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

        </div>

        <button
          onClick={handleCreateRework}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
        >
          Create Rework Order
        </button>

      </div>

      {/* =====================================================
          REWORK ACTIONS
      ====================================================== */}

      <div className="bg-white rounded-xl shadow-sm border p-6">

        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Rework Order Actions
        </h2>

        <div className="flex flex-col md:flex-row gap-4">

          <input
            type="number"
            placeholder="Enter Rework ID"
            value={reworkId}
            onChange={(e) => setReworkId(e.target.value)}
            className="border rounded-lg px-4 py-2 flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* START REWORK */}
          <button
            onClick={handleStartRework}
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg"
          >
            Start Rework
          </button>

          {/* COMPLETE REWORK */}
          <button
            onClick={handleCompleteRework}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
          >
            Complete Rework
          </button>

        </div>
      </div>

    </div>
  );
}