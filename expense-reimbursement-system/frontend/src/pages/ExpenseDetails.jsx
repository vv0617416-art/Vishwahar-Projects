import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function ExpenseDetails() {
  const { expenseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // Receipt states
  const [receiptFile, setReceiptFile] = useState(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const fetchExpense = async () => {
    try {
      const response = await api.get(`/expenses/${expenseId}`);
      setExpense(response.data);
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to load expense";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpense();
  }, [expenseId]);

  // --------------------------------------------------
  // SUBMIT EXPENSE
  // --------------------------------------------------

  const handleSubmitExpense = async () => {
    try {
      setSubmitting(true);

      const response = await api.post(
        `/expenses/${expenseId}/submit`
      );

      setExpense(response.data);

      toast.success("Expense submitted successfully");
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to submit expense";

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // UPLOAD RECEIPT
  // --------------------------------------------------

  const handleReceiptUpload = async () => {
    if (!receiptFile) {
      toast.error("Please select a receipt file");
      return;
    }

    try {
      setUploadingReceipt(true);

      const formData = new FormData();

      formData.append("file", receiptFile);

      const response = await api.post(
        `/expenses/${expenseId}/receipt`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setReceipt(response.data);

      toast.success("Receipt uploaded successfully");

      setReceiptFile(null);

      // Reset file input
      const fileInput =
        document.getElementById("receipt-file");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to upload receipt";

      toast.error(message);
    } finally {
      setUploadingReceipt(false);
    }
  };

  // --------------------------------------------------
  // APPROVE EXPENSE
  // --------------------------------------------------

  const handleApprove = async () => {
    try {
      setSubmitting(true);

      await api.post(
        `/approvals/${expenseId}/approve`
      );

      toast.success("Expense approved successfully");

      setExpense((previousExpense) => ({
        ...previousExpense,
        status: "APPROVED",
      }));
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to approve expense";

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // REJECT EXPENSE
  // --------------------------------------------------

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error("Rejection reason is required");
      return;
    }

    try {
      setSubmitting(true);

      await api.post(
        `/approvals/${expenseId}/reject`,
        {
          rejection_reason: rejectionReason.trim(),
        }
      );

      toast.success("Expense rejected successfully");

      setExpense((previousExpense) => ({
        ...previousExpense,
        status: "REJECTED",
      }));

      setRejectionReason("");
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to reject expense";

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // STRIPE REIMBURSEMENT
  // --------------------------------------------------

  const handleReimbursement = async () => {
    try {
      setSubmitting(true);

      const response = await api.post(
        `/payments/create-checkout-session?expense_id=${expenseId}`
      );

      toast.success("Redirecting to Stripe Checkout...");

      window.location.href =
        response.data.checkout_url;
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to create payment checkout";

      toast.error(message);

      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // STATUS STYLE
  // --------------------------------------------------

  const getStatusClass = (status) => {
    switch (status) {
      case "DRAFT":
        return "bg-gray-100 text-gray-700";

      case "SUBMITTED":
        return "bg-yellow-100 text-yellow-700";

      case "APPROVED":
        return "bg-blue-100 text-blue-700";

      case "REJECTED":
        return "bg-red-100 text-red-700";

      case "REIMBURSEMENT_PENDING":
        return "bg-orange-100 text-orange-700";

      case "PAID":
        return "bg-green-100 text-green-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600 text-lg">
          Loading expense...
        </p>
      </div>
    );
  }

  // --------------------------------------------------
  // NOT FOUND
  // --------------------------------------------------

  if (!expense) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">

          <h1 className="text-xl font-bold text-gray-800">
            Expense not found
          </h1>

          <Link
            to="/expenses"
            className="inline-block mt-4 text-blue-600 font-semibold hover:underline"
          >
            Back to Expenses
          </Link>

        </div>
      </div>
    );
  }

  const isManagerOrAdmin =
    user?.role === "manager" ||
    user?.role === "admin";

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">

          <div className="flex items-center justify-between">

            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Expense Details
              </h1>

              <p className="text-gray-500 mt-2">
                {expense.expense_number}
              </p>
            </div>

            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusClass(
                expense.status
              )}`}
            >
              {expense.status}
            </span>

          </div>

        </div>

        {/* Details */}
        <div className="bg-white rounded-xl shadow-lg p-8">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Expense Number */}
            <div>
              <p className="text-sm text-gray-500">
                Expense Number
              </p>

              <p className="text-lg font-semibold text-gray-800 mt-1">
                {expense.expense_number}
              </p>
            </div>

            {/* Amount */}
            <div>
              <p className="text-sm text-gray-500">
                Amount
              </p>

              <p className="text-lg font-semibold text-gray-800 mt-1">
                ₹{expense.amount}
              </p>
            </div>

            {/* Category */}
            <div>
              <p className="text-sm text-gray-500">
                Category ID
              </p>

              <p className="text-lg font-semibold text-gray-800 mt-1">
                {expense.category_id}
              </p>
            </div>

            {/* Date */}
            <div>
              <p className="text-sm text-gray-500">
                Expense Date
              </p>

              <p className="text-lg font-semibold text-gray-800 mt-1">
                {expense.expense_date}
              </p>
            </div>

            {/* User */}
            <div>
              <p className="text-sm text-gray-500">
                User ID
              </p>

              <p className="text-lg font-semibold text-gray-800 mt-1">
                {expense.user_id}
              </p>
            </div>

            {/* Status */}
            <div>
              <p className="text-sm text-gray-500">
                Status
              </p>

              <p className="text-lg font-semibold text-gray-800 mt-1">
                {expense.status}
              </p>
            </div>

          </div>

          {/* Description */}
          <div className="mt-6">

            <p className="text-sm text-gray-500">
              Description
            </p>

            <div className="mt-2 bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-gray-700">
                {expense.description ||
                  "No description provided"}
              </p>
            </div>

          </div>

          {/* --------------------------------------------------
              RECEIPT UPLOAD
          -------------------------------------------------- */}

          {user?.role === "employee" &&
            expense.status === "DRAFT" && (
              <div className="mt-8 border-t pt-6">

                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Receipt
                </h2>

                <p className="text-sm text-gray-500 mb-4">
                  Upload your receipt in JPG, JPEG, PNG or PDF format.
                </p>

                <div className="flex flex-col md:flex-row gap-4">

                  <input
                    id="receipt-file"
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) =>
                      setReceiptFile(
                        e.target.files[0]
                      )
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-3"
                  />

                  <button
                    type="button"
                    onClick={handleReceiptUpload}
                    disabled={uploadingReceipt}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-indigo-300 whitespace-nowrap"
                  >
                    {uploadingReceipt
                      ? "Uploading..."
                      : "Upload Receipt"}
                  </button>

                </div>

                {receipt && (
                  <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">

                    <p className="text-green-700 font-semibold">
                      Receipt uploaded successfully
                    </p>

                    <p className="text-sm text-gray-600 mt-1">
                      {receipt.file_name}
                    </p>

                  </div>
                )}

              </div>
            )}

          {/* Manager Approval */}
          {isManagerOrAdmin &&
            expense.status === "SUBMITTED" && (
              <div className="mt-8 border-t pt-6">

                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Approval
                </h2>

                <div className="flex gap-4">

                  <button
                    onClick={handleApprove}
                    disabled={submitting}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-green-300"
                  >
                    {submitting
                      ? "Processing..."
                      : "Approve"}
                  </button>

                  <button
                    onClick={handleReject}
                    disabled={submitting}
                    className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 disabled:bg-red-300"
                  >
                    Reject
                  </button>

                </div>

                <div className="mt-4">

                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rejection Reason
                  </label>

                  <textarea
                    value={rejectionReason}
                    onChange={(e) =>
                      setRejectionReason(e.target.value)
                    }
                    placeholder="Enter rejection reason"
                    rows="3"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-red-500"
                  />

                </div>

              </div>
            )}

          {/* Employee Submit */}
          {user?.role === "employee" &&
            expense.status === "DRAFT" && (
              <div className="mt-8 border-t pt-6">

                <button
                  onClick={handleSubmitExpense}
                  disabled={submitting}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-300"
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit Expense"}
                </button>

              </div>
            )}

          {/* Reimbursement */}
          {expense.status === "APPROVED" && (
            <div className="mt-8 border-t pt-6">

              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Reimbursement
              </h2>

              <p className="text-gray-500 mb-4">
                This expense has been approved and is ready
                for reimbursement.
              </p>

              <button
                onClick={handleReimbursement}
                disabled={submitting}
                className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-purple-300"
              >
                {submitting
                  ? "Processing..."
                  : "Proceed to Reimbursement"}
              </button>

            </div>
          )}

          {/* Back */}
          <div className="flex gap-4 mt-8">

            <button
              onClick={() => navigate("/expenses")}
              className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300"
            >
              Back
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default ExpenseDetails;