import { useEffect, useState } from "react";
import api from "../../api/axios";

function PaymentHistory() {
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // =====================================================
  // LOAD PAYMENT HISTORY
  // =====================================================

  useEffect(() => {
    fetchPayments();
  }, []);


  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/payments/history"
      );

      setPayments(response.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load payment history."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "-";
    }

    return new Date(dateValue).toLocaleString(
      "en-IN"
    );
  };


  // =====================================================
  // FORMAT AMOUNT
  // =====================================================

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };


  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (paymentStatus) => {
    const currentStatus =
      paymentStatus?.toLowerCase();

    if (
      currentStatus === "succeeded" ||
      currentStatus === "success" ||
      currentStatus === "paid"
    ) {
      return "status-success";
    }

    if (
      currentStatus === "failed" ||
      currentStatus === "cancelled" ||
      currentStatus === "canceled"
    ) {
      return "status-rejected";
    }

    return "status-pending";
  };


  // =====================================================
  // CALCULATE COUNTS
  // =====================================================

  const successfulPayments = payments.filter(
    (payment) =>
      payment.status?.toLowerCase() ===
      "succeeded"
  );


  const pendingPayments = payments.filter(
    (payment) =>
      payment.status?.toLowerCase() !==
        "succeeded" &&
      payment.status?.toLowerCase() !==
        "failed"
  );


  const totalSuccessfulAmount =
    successfulPayments.reduce(
      (total, payment) =>
        total + Number(payment.amount || 0),
      0
    );


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-page">

        <div className="info-card">
          <p>
            Loading payment history...
          </p>
        </div>

      </div>
    );
  }


  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="dashboard-page">

      {/* PAGE HEADER */}

      <div className="page-header">

        <div>
          <h1>Payment History</h1>

          <p>
            View all subscription payment transactions.
          </p>
        </div>

      </div>


      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}


      {/* SUMMARY CARDS */}

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Payments</h3>

          <p>
            {payments.length}
          </p>
        </div>


        <div className="stat-card">
          <h3>Successful Payments</h3>

          <p>
            {successfulPayments.length}
          </p>
        </div>


        <div className="stat-card">
          <h3>Pending Payments</h3>

          <p>
            {pendingPayments.length}
          </p>
        </div>


        <div className="stat-card">
          <h3>Total Successful Amount</h3>

          <p>
            ₹{formatAmount(
              totalSuccessfulAmount
            )}
          </p>
        </div>

      </div>


      {/* PAYMENT HISTORY TABLE */}

      <h2 className="section-title">
        All Payments
      </h2>


      {payments.length > 0 ? (
        <div className="table-container">

          <table className="data-table">

            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Amount</th>
                <th>Currency</th>
                <th>Status</th>
                <th>Created At</th>
              </tr>
            </thead>


            <tbody>

              {payments.map((payment) => (
                <tr key={payment.id}>

                  <td>
                    #{payment.id}
                  </td>


                  <td>
                    ₹{formatAmount(
                      payment.amount
                    )}
                  </td>


                  <td>
                    {payment.currency
                      ?.toUpperCase() || "-"}
                  </td>


                  <td>
                    <span
                      className={`status-badge ${getStatusClass(
                        payment.status
                      )}`}
                    >
                      {payment.status || "-"}
                    </span>
                  </td>


                  <td>
                    {formatDate(
                      payment.created_at
                    )}
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      ) : (
        !error && (
          <div className="info-card">

            <p>
              No payment history found.
            </p>

          </div>
        )
      )}

    </div>
  );
}

export default PaymentHistory;