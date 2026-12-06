import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Payments.css";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [invoiceId, setInvoiceId] = useState("");
  const [stripePaymentId, setStripePaymentId] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const role = localStorage.getItem("role");

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const url =
        role === "customer"
          ? "/payments/my-payments"
          : "/payments/";

      const response = await api.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setPayments(response.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  const createPayment = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/payments/",
        {
          invoice_id: Number(invoiceId),
          stripe_payment_id: stripePaymentId,
          amount: Number(amount),
          status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Payment created successfully");

      resetForm();
      fetchPayments();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to create payment"
      );
    }
  };

  const editPayment = (payment) => {
    setEditingId(payment.id);
    setInvoiceId(payment.invoice_id);
    setStripePaymentId(payment.stripe_payment_id || "");
    setAmount(payment.amount);
    setStatus(payment.status);

    setIsEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const updatePayment = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/payments/${editingId}`,
        {
          invoice_id: Number(invoiceId),
          stripe_payment_id: stripePaymentId,
          amount: Number(amount),
          status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Payment updated successfully");

      resetForm();
      fetchPayments();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to update payment"
      );
    }
  };

  const deletePayment = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this payment?"
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/payments/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Payment deleted successfully");

      fetchPayments();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to delete payment"
      );
    }
  };

  const downloadReceipt = async (paymentId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get(
        `/payments/${paymentId}/receipt`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");
      link.href = url;
      link.download = `payment_receipt_${paymentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading receipt:", error);
      toast.error("Failed to download receipt");
    }
  };

  const resetForm = () => {
    setInvoiceId("");
    setStripePaymentId("");
    setAmount("");
    setStatus("");
    setEditingId(null);
    setIsEditing(false);
  };

  const filteredPayments = payments.filter(
    (payment) =>
      payment.status
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (payment.stripe_payment_id || "")
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <h2 className="loading">
        Loading Payments...
      </h2>
    );
  }

  return (
    <>
      <Navbar />

      <div className="payments-layout">
        <Sidebar />

        <div className="payments-content">
          <h2 className="page-title">
            {role === "customer"
              ? "My Payments"
              : "Payment Management"}
          </h2>

          {role !== "customer" && (
            <div className="form-card">
              <form
                onSubmit={isEditing ? updatePayment : createPayment}
                className="payment-form"
              >
                <input
                  type="number"
                  placeholder="Invoice ID"
                  value={invoiceId}
                  onChange={(e) => setInvoiceId(e.target.value)}
                  required
                />

                <input
                  type="text"
                  placeholder="Stripe Payment ID"
                  value={stripePaymentId}
                  onChange={(e) => setStripePaymentId(e.target.value)}
                  required
                />

                <input
                  type="number"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  required
                >
                  <option value="">Select Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Completed">Completed</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded">Refunded</option>
                </select>

                <div className="button-group">
                  <button
                    type="submit"
                    className="save-btn"
                  >
                    {isEditing
                      ? "Update Payment"
                      : "Add Payment"}
                  </button>

                  {isEditing && (
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={resetForm}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          <div className="table-card">
            <div className="table-header">
              <h3>Payments</h3>

              <input
                type="text"
                placeholder="Search..."
                className="search-box"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <table className="payments-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Invoice ID</th>
                  <th>Stripe Payment ID</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="no-data">
                      No Payments Found
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td>{payment.id}</td>
                      <td>{payment.invoice_id}</td>
                      <td>{payment.stripe_payment_id}</td>
                      <td>{payment.amount}</td>
                      <td>{payment.status}</td>

                      <td>
                        <button
                          className="receipt-btn"
                          onClick={() =>
                            downloadReceipt(payment.id)
                          }
                        >
                          Receipt
                        </button>

                        {role !== "customer" && (
                          <>
                            <button
                              className="edit-btn"
                              onClick={() => editPayment(payment)}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-btn"
                              onClick={() =>
                                deletePayment(payment.id)
                              }
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export default Payments;