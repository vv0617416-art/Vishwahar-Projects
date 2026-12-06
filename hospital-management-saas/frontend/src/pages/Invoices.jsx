import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreateInvoiceModal from "../components/CreateInvoiceModal";

function Invoices() {

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const role = localStorage.getItem("role");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);

  const fetchInvoices = async () => {

    try {

      setLoading(true);

      const res = await api.get("/invoices");

      setInvoices(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load invoices"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleEdit = (invoice) => {
    setEditingInvoice(invoice);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this invoice?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/invoices/${id}`);

      toast.success(
        "Invoice deleted successfully"
      );

      fetchInvoices();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete invoice"
      );

    }

  };

  const handleClose = () => {
    setEditingInvoice(null);
    setShowCreateModal(false);
  };

  const filteredInvoices = invoices.filter(
    (invoice) =>
      String(invoice.patient_id)
        .includes(search) ||
      invoice.payment_status
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >

        <h2>Invoices</h2>

        {role !== "Patient" && (
  <button
    onClick={() => {
      setEditingInvoice(null);
      setShowCreateModal(true);
    }}
    style={{
      padding: "10px 18px",
      background: "#2563eb",
      color: "#fff",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
    }}
  >
    + Add Invoice
  </button>
)}

      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
        }}
      >

        <input
          type="text"
          placeholder="Search invoice..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            width: "300px",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={fetchInvoices}
          style={{
            background: "#16a34a",
            color: "#fff",
            border: "none",
            padding: "10px 18px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>

      </div>

      <table
        border="1"
        cellPadding="10"
        width="100%"
        style={{
          borderCollapse: "collapse",
          background: "#fff",
        }}
      >

        <thead>

          <tr>
            <th>#</th>
            <th>Patient ID</th>
            <th>Total Amount</th>
            <th>Payment Status</th>
            <th>Actions</th>
          </tr>

        </thead>

        <tbody>

          {loading ? (

            <tr>
              <td
                colSpan="5"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                Loading...
              </td>
            </tr>

          ) : filteredInvoices.length > 0 ? (

            filteredInvoices.map((invoice, index) => (

              <tr key={invoice.id}>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {index + 1}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {invoice.patient_id}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  ₹{invoice.total_amount}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {invoice.payment_status}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >

                  {role !== "Patient" && (
  <>
    <button
      onClick={() =>
        handleEdit(invoice)
      }
      style={{
        background: "orange",
        color: "#fff",
        border: "none",
        padding: "6px 12px",
        marginRight: "10px",
        borderRadius: "5px",
        cursor: "pointer",
      }}
    >
      Edit
    </button>

    <button
      onClick={() =>
        handleDelete(invoice.id)
      }
      style={{
        background: "red",
        color: "#fff",
        border: "none",
        padding: "6px 12px",
        borderRadius: "5px",
        cursor: "pointer",
      }}
    >
      Delete
    </button>
  </>
)}

                  <button
                    onClick={() =>
                      handleDelete(invoice.id)
                    }
                    style={{
                      background: "red",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))

          ) : (

            <tr>

              <td
                colSpan="5"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                No invoices found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      {role !== "Patient" && (
  <CreateInvoiceModal
    show={showCreateModal}
    onClose={handleClose}
    fetchInvoices={fetchInvoices}
    editingInvoice={editingInvoice}
  />
)}
    </div>
  );
}

export default Invoices;