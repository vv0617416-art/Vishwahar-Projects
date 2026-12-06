import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PaymentForm from "../components/PaymentForm";

import "./Invoices.css";

function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [workOrderId, setWorkOrderId] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [clientSecret, setClientSecret] = useState("");
  const [paymentIntentId, setPaymentIntentId] = useState("");
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const role = localStorage.getItem("role");

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const url =
        role === "customer"
          ? "/invoices/my-invoices"
          : "/invoices/";

      const response = await api.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setInvoices(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  const createInvoice = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/invoices/",
        {
          work_order_id: Number(workOrderId),
          total_amount: Number(totalAmount),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Invoice created successfully");

      resetForm();
      fetchInvoices();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to create invoice"
      );
    }
  };

  const editInvoice = (invoice) => {
    setEditingId(invoice.id);
    setWorkOrderId(invoice.work_order_id);
    setTotalAmount(invoice.total_amount);
    setPaymentStatus(invoice.payment_status || "");

    setIsEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const updateInvoice = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/invoices/${editingId}`,
        {
          total_amount: Number(totalAmount),
          payment_status: paymentStatus,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Invoice updated successfully");

      resetForm();
      fetchInvoices();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to update invoice"
      );
    }
  };

  const deleteInvoice = async (id) => {
    if (!window.confirm("Delete this invoice?")) return;

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/invoices/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Invoice deleted successfully");

      fetchInvoices();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to delete invoice"
      );
    }
  };

  const downloadInvoice = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get(`/invoices/${id}/pdf`, {
        responseType: "blob",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `invoice_${id}.pdf`);

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      toast.error("Failed to download invoice");
    }
  };

  const payInvoice = async (invoiceId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.post(
        "/payments/create-intent",
        {
          invoice_id: invoiceId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setClientSecret(response.data.client_secret);
      setPaymentIntentId(response.data.payment_intent_id);
      setSelectedInvoiceId(invoiceId);
      setShowPaymentForm(true);

      toast.success("Payment Intent Created");
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.detail ||
          "Failed to create payment"
      );
    }
  };

  const resetForm = () => {
    setWorkOrderId("");
    setTotalAmount("");
    setPaymentStatus("");
    setEditingId(null);
    setIsEditing(false);
  };

  const filteredInvoices = invoices.filter(
    (invoice) =>
      (invoice.payment_status || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      String(invoice.work_order_id || "").includes(search) ||
      String(invoice.total_amount || "").includes(search)
  );

  if (loading) {
    return (
      <div className="loading">
        <h2>Loading Invoices...</h2>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="invoices-layout">
        <Sidebar />

        <div className="invoices-content">
          <h2 className="page-title">
            {role === "customer" ? "My Invoices" : "Invoice Management"}
          </h2>

          {role !== "customer" && (
            <div className="form-card">
              <form
                className="invoice-form"
                onSubmit={isEditing ? updateInvoice : createInvoice}
              >
                <input
                  type="number"
                  placeholder="Work Order ID"
                  value={workOrderId}
                  onChange={(e) => setWorkOrderId(e.target.value)}
                  required
                  disabled={isEditing}
                />

                <input
                  type="number"
                  placeholder="Total Amount"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  required
                />

                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  disabled={!isEditing}
                >
                  <option value="">Select Payment Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Failed">Failed</option>
                </select>

                <div className="button-group">
                  <button
                    type="submit"
                    className="save-btn"
                  >
                    {isEditing ? "Update Invoice" : "Add Invoice"}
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
              <h3>Invoices</h3>

              <input
                type="text"
                className="search-box"
                placeholder="Search invoices..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <table className="invoices-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Work Order ID</th>
                  <th>Total Amount</th>
                  <th>Payment Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="no-data">
                      No Invoices Found
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td>{invoice.id}</td>
                      <td>{invoice.work_order_id}</td>
                      <td>₹{invoice.total_amount}</td>
                      <td>
                        <span
                          className={
                            invoice.payment_status === "Paid"
                              ? "status paid"
                              : invoice.payment_status === "Pending"
                              ? "status pending"
                              : "status failed"
                          }
                        >
                          {invoice.payment_status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="download-btn"
                          onClick={() => downloadInvoice(invoice.id)}
                        >
                          Download PDF
                        </button>

                        {role === "customer" &&
                          invoice.payment_status === "Pending" && (
                            <button
                              className="pay-btn"
                              onClick={() => payInvoice(invoice.id)}
                            >
                              Pay Now
                            </button>
                          )}

                        {role !== "customer" && (
                          <>
                            <button
                              className="edit-btn"
                              onClick={() => editInvoice(invoice)}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-btn"
                              onClick={() => deleteInvoice(invoice.id)}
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

          {showPaymentForm && (
            <div className="payment-form-container">
              <PaymentForm
                clientSecret={clientSecret}
                invoiceId={selectedInvoiceId}
                paymentIntentId={paymentIntentId}
                onSuccess={() => {
                  setShowPaymentForm(false);
                  fetchInvoices();
                }}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Invoices;