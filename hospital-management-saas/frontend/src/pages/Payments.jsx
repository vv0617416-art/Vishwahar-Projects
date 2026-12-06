import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreatePaymentModal from "../components/CreatePaymentModal";

function Payments() {

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchPayments = async () => {

    try {

      setLoading(true);

      const res = await api.get("/payments");

      setPayments(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load payments"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleClose = () => {
    setShowCreateModal(false);
  };

  const filteredPayments = payments.filter(
    (payment) =>
      String(payment.invoice_id).includes(search) ||
      payment.payment_status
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

        <h2>Payments</h2>

        <button
          onClick={() => setShowCreateModal(true)}
          style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          + Make Payment
        </button>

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
          placeholder="Search payment..."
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
          onClick={fetchPayments}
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
            <th>Invoice ID</th>
            <th>Amount</th>
            <th>Payment Intent ID</th>
            <th>Payment Status</th>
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

          ) : filteredPayments.length > 0 ? (

            filteredPayments.map((payment, index) => (

              <tr key={payment.id}>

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
                  {payment.invoice_id}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  ₹{payment.amount}
                </td>

                <td
                  style={{
                    textAlign: "center",
                    fontSize: "12px",
                    wordBreak: "break-all",
                  }}
                >
                  {payment.payment_intent_id}
                </td>

                <td
                  style={{
                    textAlign: "center",
                    color:
                      payment.payment_status === "Paid"
                        ? "green"
                        : payment.payment_status === "Pending"
                        ? "orange"
                        : "red",
                    fontWeight: "bold",
                  }}
                >
                  {payment.payment_status}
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
                No payments found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      <CreatePaymentModal
        show={showCreateModal}
        onClose={handleClose}
        fetchPayments={fetchPayments}
      />

    </div>
  );
}

export default Payments;